import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, sql } from "../src/db";
import { randomBytes } from "node:crypto";
import { githubLinks, users } from "../src/db/schema";
import {
  beginGithubLink,
  confirmGithubLink,
  createdByLegacyGithub,
  emailKey,
  githubDecision,
  verifiedGithubEmail,
} from "../src/lib/github-link";

// Pre-auth browser nonce (set by githubLogin before the redirect to GitHub).
const preauth = randomBytes(32).toString("hex");
const email = (address: string, verified = true, primary = true) => ({
  email: address,
  verified,
  primary,
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("GitHub decisions", () => {
  it("requires password confirmation for a matching verified email", () => {
    expect(githubDecision(false, true, true)).toBe("pending");
  });
  it("rejects unverified email even when it matches a local user", () => {
    expect(githubDecision(false, false, true)).toBe("reject");
    expect(githubDecision(false, false, false)).toBe("reject");
    expect(
      verifiedGithubEmail([email("local@example.invalid", false)]),
    ).toBeUndefined();
  });
  it("prefers primary verified email and falls back to the first verified email", () => {
    expect(
      verifiedGithubEmail([
        email("unverified@x.invalid", false),
        email("First@x.invalid", true, false),
        email("Primary@x.invalid"),
      ]),
    ).toBe("primary@x.invalid");
    expect(
      verifiedGithubEmail([
        email("unverified@x.invalid", false),
        email("First@x.invalid", true, false),
      ]),
    ).toBe("first@x.invalid");
  });
  it("signs in only known provider IDs and creates for new verified email", () => {
    expect(githubDecision(true, false, false)).toBe("signin");
    expect(githubDecision(false, true, false)).toBe("create");
  });
});

describe.skipIf(!process.env.DATABASE_URL)("GitHub linking Postgres", () => {
  const prefix = "github-test-" + randomUUID();
  const ids: string[] = [];
  const password = "existing-password";
  let sequence = 0;
  async function local(extra: Partial<typeof users.$inferInsert> = {}) {
    const id = prefix + ++sequence;
    ids.push(id);
    const [user] = await db
      .insert(users)
      .values({
        id,
        email: id + "@example.invalid",
        username: id,
        password: await hash(password, 4),
        ...extra,
      })
      .returning();
    return user;
  }
  function mockEmails(emails: ReturnType<typeof email>[], ok = true) {
    const mock = vi.fn().mockResolvedValue({ ok, json: async () => emails });
    vi.stubGlobal("fetch", mock);
    return mock;
  }
  afterAll(async () => {
    for (const id of ids) await db.delete(users).where(eq(users.id, id));
    await sql`delete from rate_limits where id like ${"github-link:" + prefix + "%"}`;
    await sql.end();
  });
  it("never signs in or sets github_id on a verified email match; stores only a hash", async () => {
    const user = await local({
      email: prefix.toUpperCase() + "@EXAMPLE.INVALID",
    });
    const fetch = mockEmails([
      email("new@example.invalid"),
      email(user.email.toLowerCase(), true, false),
    ]);
    const result = await beginGithubLink(
      prefix + "pending",
      "oauth-token",
      undefined,
      preauth,
    );
    expect(result.kind).toBe("pending");
    expect(result).not.toHaveProperty("user");
    expect(
      (await db.select().from(users).where(eq(users.id, user.id)))[0].githubId,
    ).toBeNull();
    if (result.kind !== "pending") throw new Error("Expected pending");
    const [row] = await db
      .select()
      .from(githubLinks)
      .where(eq(githubLinks.userId, user.id));
    expect(row.tokenHash).not.toBe(result.token);
    expect(row.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(+row.expiresAt - Date.now()).toBeGreaterThan(590000);
    expect(+row.expiresAt - Date.now()).toBeLessThanOrEqual(600000);
    expect(fetch).toHaveBeenCalledWith(
      "https://api.github.com/user/emails",
      expect.objectContaining({
        headers: {
          Authorization: "Bearer oauth-token",
          Accept: "application/vnd.github+json",
          "User-Agent": "dhad-hub",
        },
      }),
    );
    expect(
      await confirmGithubLink(result.token, result.binding, "wrong"),
    ).toBeNull();
    expect(
      await confirmGithubLink(
        (result.token[0] === "0" ? "1" : "0") + result.token.slice(1),
        result.binding,
        password,
      ),
    ).toBeNull();
    const linked = await confirmGithubLink(
      result.token,
      result.binding,
      password,
    );
    expect(linked?.id).toBe(user.id);
    expect(linked?.githubId).toBe(prefix + "pending");
    expect(
      await confirmGithubLink(result.token, result.binding, password),
    ).toBeNull();
  });
  it("binds the link to the pre-auth browser nonce of the browser that started the flow", async () => {
    const user = await local();
    mockEmails([email(user.email)]);
    for (const binding of [undefined, "", "not-hex", preauth.slice(1)])
      expect(
        (await beginGithubLink(prefix + "nonce", "token", undefined, binding))
          .kind,
      ).toBe("reject");
    expect(
      await db
        .select()
        .from(githubLinks)
        .where(eq(githubLinks.userId, user.id)),
    ).toHaveLength(0);
    const result = await beginGithubLink(
      prefix + "nonce",
      "token",
      undefined,
      preauth,
    );
    if (result.kind !== "pending") throw new Error("Expected pending");
    expect(result.binding).toBe(preauth);
    const otherBrowser = randomBytes(32).toString("hex");
    expect(
      await confirmGithubLink(result.token, otherBrowser, password),
    ).toBeNull();
    expect(await confirmGithubLink(result.token, "", password)).toBeNull();
    expect((await confirmGithubLink(result.token, preauth, password))?.id).toBe(
      user.id,
    );
  });
  it("rejects expired tokens", async () => {
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(
      prefix + "expired",
      "token",
      undefined,
      preauth,
    );
    if (result.kind !== "pending") throw new Error("Expected pending");
    await db
      .update(githubLinks)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(githubLinks.userId, user.id));
    expect(
      await confirmGithubLink(result.token, result.binding, password),
    ).toBeNull();
  });
  it("rate limits confirmation by user", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "1");
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(
      prefix + "limited",
      "token",
      undefined,
      preauth,
    );
    if (result.kind !== "pending") throw new Error("Expected pending");
    expect(
      await confirmGithubLink(result.token, result.binding, "wrong"),
    ).toBeNull();
    expect(
      await confirmGithubLink(result.token, result.binding, password),
    ).toBeNull();
  });
  it("never links or creates with unverified email", async () => {
    const user = await local();
    mockEmails([email(user.email, false)]);
    expect(
      (
        await beginGithubLink(
          prefix + "unverified",
          "token",
          undefined,
          preauth,
        )
      ).kind,
    ).toBe("reject");
    mockEmails([email(prefix + "new@example.invalid", false)]);
    expect(
      (
        await beginGithubLink(
          prefix + "unverified-new",
          "token",
          undefined,
          preauth,
        )
      ).kind,
    ).toBe("reject");
    expect(
      await db
        .select()
        .from(users)
        .where(eq(users.githubId, prefix + "unverified-new")),
    ).toHaveLength(0);
    expect(
      await db
        .select()
        .from(githubLinks)
        .where(eq(githubLinks.userId, user.id)),
    ).toHaveLength(0);
  });
  it("signs in known github_id without relying on email, and rejects disabled users", async () => {
    const user = await local({ githubId: prefix + "known" });
    const fetch = mockEmails([]);
    const result = await beginGithubLink(user.githubId!);
    expect(result.kind === "signin" && result.user.id).toBe(user.id);
    expect(fetch).not.toHaveBeenCalled();
    await db.update(users).set({ disabled: true }).where(eq(users.id, user.id));
    expect((await beginGithubLink(user.githubId!)).kind).toBe("reject");
  });
  it("creates a new user only with a verified email and provider id", async () => {
    mockEmails([
      email(prefix + "unverified@example.invalid", false),
      email(prefix + "created@example.invalid"),
    ]);
    const result = await beginGithubLink(
      prefix + "created",
      "token",
      "New user",
      preauth,
    );
    expect(result.kind).toBe("signin");
    if (result.kind !== "signin") throw new Error("Expected sign-in");
    ids.push(result.user.id);
    expect(result.user.email).toBe(prefix + "created@example.invalid");
    expect(result.user.githubId).toBe(prefix + "created");
  });
  it("rejects disabled and already linked email matches", async () => {
    const user = await local({ disabled: true });
    mockEmails([email(user.email)]);
    expect(
      (await beginGithubLink(prefix + "disabled", "token", undefined, preauth))
        .kind,
    ).toBe("reject");
    await db
      .update(users)
      .set({ disabled: false, githubId: prefix + "other" })
      .where(eq(users.id, user.id));
    expect(
      (await beginGithubLink(prefix + "different", "token", undefined, preauth))
        .kind,
    ).toBe("reject");
  });
  it("consumes a pending token only once under concurrent confirmations", async () => {
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(
      prefix + "concurrent",
      "token",
      undefined,
      preauth,
    );
    if (result.kind !== "pending") throw new Error("Expected pending");
    const results = await Promise.all([
      confirmGithubLink(result.token, result.binding, password),
      confirmGithubLink(result.token, result.binding, password),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });
  async function pendingFor(suffix: string) {
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(
      prefix + suffix,
      "token",
      undefined,
      preauth,
    );
    if (result.kind !== "pending") throw new Error("Expected pending");
    const [row] = await db
      .select()
      .from(githubLinks)
      .where(eq(githubLinks.userId, user.id));
    return { user, result, row };
  }
  it("binds the link cookie to the pre-auth binding cookie of the same browser", async () => {
    const { user, result } = await pendingFor("bound");
    expect(result.binding).toMatch(/^[a-f0-9]{64}$/);
    expect(result.binding).not.toBe(result.token);
    const other = randomBytes(32).toString("hex");
    // The link cookie copied into another browser (no or a different binding).
    expect(await confirmGithubLink(result.token, "", password)).toBeNull();
    expect(await confirmGithubLink(result.token, other, password)).toBeNull();
    // Another browser's binding with its own token cannot be swapped in either.
    expect(await confirmGithubLink(other, result.binding, password)).toBeNull();
    expect(
      (await db.select().from(users).where(eq(users.id, user.id)))[0].githubId,
    ).toBeNull();
    const linked = await confirmGithubLink(
      result.token,
      result.binding,
      password,
    );
    expect(linked?.githubId).toBe(prefix + "bound");
  });
  it("rejects malformed tokens and bindings before touching the database", async () => {
    const { result } = await pendingFor("format");
    const select = vi.spyOn(db, "select");
    try {
      for (const [token, binding] of [
        [result.token.toUpperCase(), result.binding],
        [result.token + "0", result.binding],
        [result.token, result.binding.toUpperCase()],
        [result.token, result.binding.slice(1)],
      ])
        expect(await confirmGithubLink(token, binding, password)).toBeNull();
      expect(
        await confirmGithubLink(result.token, result.binding, "x".repeat(73)),
      ).toBeNull();
      expect(select).not.toHaveBeenCalled();
    } finally {
      select.mockRestore();
    }
  });
  it("never uses an unverified secondary email to find a local account", async () => {
    const user = await local();
    mockEmails([
      email(prefix + "attacker@example.invalid"),
      email(user.email, false, false),
    ]);
    const result = await beginGithubLink(
      prefix + "unverified-secondary",
      "t",
      undefined,
      preauth,
    );
    expect(result.kind).toBe("signin");
    if (result.kind !== "signin") throw new Error("Expected sign-in");
    ids.push(result.user.id);
    expect(result.user.id).not.toBe(user.id);
    expect(result.user.email).toBe(prefix + "attacker@example.invalid");
    expect(
      await db
        .select()
        .from(githubLinks)
        .where(eq(githubLinks.userId, user.id)),
    ).toHaveLength(0);
  });
  it("does not consume the token when the account was linked in the meantime", async () => {
    const { user, result } = await pendingFor("linked-meanwhile");
    await db
      .update(users)
      .set({ githubId: prefix + "elsewhere" })
      .where(eq(users.id, user.id));
    expect(
      await confirmGithubLink(result.token, result.binding, password),
    ).toBeNull();
    expect(
      await db
        .select()
        .from(githubLinks)
        .where(eq(githubLinks.userId, user.id)),
    ).toHaveLength(1);
  });
  // Holds the user's row lock in another transaction while a confirmation runs,
  // so the test can act between the confirmation's lock wait and its commit.
  async function whileUserLocked(
    userId: string,
    during: (pending: Promise<unknown>) => Promise<void>,
    start: () => Promise<unknown>,
  ) {
    const locker = (await import("postgres")).default(
      process.env.DATABASE_URL!,
      { max: 1 },
    );
    try {
      let release!: () => void;
      const released = new Promise<void>((r) => (release = r));
      let locked!: () => void;
      const isLocked = new Promise<void>((r) => (locked = r));
      const tx = locker.begin(async (t) => {
        await t`select id from users where id = ${userId} for update`;
        locked();
        await released;
      });
      await isLocked;
      const pending = start();
      await new Promise((r) => setTimeout(r, 400));
      try {
        await during(pending);
      } finally {
        release();
        await tx;
      }
      return await pending;
    } finally {
      await locker.end();
    }
  }
  it("locks the user row before consuming the token", async () => {
    const { user, result, row } = await pendingFor("row-lock");
    let visible: readonly unknown[] = [];
    const linked = await whileUserLocked(
      user.id,
      async () => {
        // With FOR UPDATE the confirmation is still waiting on the user row and
        // has not touched the pending link; without it, it would already hold
        // the link row (deleted, uncommitted) and SKIP LOCKED would hide it.
        visible =
          await sql`select token_hash from github_links where token_hash = ${row.tokenHash} for update skip locked`;
      },
      () => confirmGithubLink(result.token, result.binding, password),
    );
    expect(visible).toHaveLength(1);
    expect((linked as { id: string } | null)?.id).toBe(user.id);
  });
  it("fails when the token is consumed by someone else before it can be deleted", async () => {
    const { user, result, row } = await pendingFor("consumed");
    const linked = await whileUserLocked(
      user.id,
      async () => {
        await sql`delete from github_links where token_hash = ${row.tokenHash}`;
      },
      () => confirmGithubLink(result.token, result.binding, password),
    );
    expect(linked).toBeNull();
    expect(
      (await db.select().from(users).where(eq(users.id, user.id)))[0].githubId,
    ).toBeNull();
  });
  it("rejects instead of signing in by email when the insert loses a race", async () => {
    const githubId = prefix + "race";
    const created = prefix + "race@example.invalid";
    const racer = prefix + "racer";
    ids.push(racer);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async () => {
        // A concurrent sign-in for the same GitHub id commits first.
        await db.insert(users).values({
          id: racer,
          email: racer + "@example.invalid",
          username: racer,
          githubId,
          password: "unused",
        });
        return { ok: true, json: async () => [email(created)] };
      }),
    );
    expect(
      (await beginGithubLink(githubId, "token", undefined, preauth)).kind,
    ).toBe("reject");
    expect(
      await db.select().from(users).where(eq(users.email, created)),
    ).toHaveLength(0);
  });
  it("rejects instead of signing in by email when a concurrent insert takes the email", async () => {
    const githubId = prefix + "email-race";
    const address = prefix + "email-race@example.invalid";
    const racer = randomUUID();
    ids.push(racer);
    mockEmails([email(address)]);
    const insert = db.insert.bind(db);
    // Between the email lookup (no local account) and our insert, another
    // request creates an account with the same email but no GitHub id.
    const spy = vi.spyOn(db, "insert").mockImplementationOnce(((
      table: typeof users,
    ) => {
      const builder = insert(table);
      const values = builder.values.bind(builder);
      builder.values = ((row: Parameters<typeof values>[0]) => {
        const query = values(row);
        const then = query.then.bind(query);
        query.then = ((ok, fail) =>
          insert(users)
            .values({
              id: racer,
              email: address,
              username: "racer-" + racer.slice(0, 8),
              password: "unused",
            })
            .then(() => then(ok, fail))) as typeof query.then;
        return query;
      }) as typeof builder.values;
      return builder;
    }) as unknown as typeof db.insert);
    try {
      const result = await beginGithubLink(
        githubId,
        "token",
        undefined,
        preauth,
      );
      expect(result.kind).toBe("reject");
      expect(result.kind === "signin" && result.user.id).toBe(false);
    } finally {
      spy.mockRestore();
    }
    const rows = await db.select().from(users).where(eq(users.email, address));
    expect(rows.map((u) => [u.id, u.githubId])).toEqual([[racer, null]]);
    expect(
      await db.select().from(githubLinks).where(eq(githubLinks.userId, racer)),
    ).toHaveLength(0);
  });
  it("compares emails with ASCII-only case folding (no Kelvin sign look-alikes)", async () => {
    expect(emailKey("Ali@Example.INVALID")).toBe("ali@example.invalid");
    expect(emailKey("\u212Aim@example.invalid")).toBeNull();
    expect(emailKey("ｋim@example.invalid")).toBeNull();
    expect(emailKey("no-at-sign")).toBeNull();
    expect(emailKey(undefined)).toBeNull();
    expect(verifiedGithubEmail([email("\u212Aim@example.invalid")])).toBe(
      undefined,
    );
    const id = randomUUID();
    ids.push(id);
    const local = "kim-" + id.slice(0, 8) + "@example.invalid";
    // A legacy-shaped account, so a look-alike match would even skip the password.
    await db.insert(users).values({
      id,
      email: local,
      username: "kim-" + id.slice(0, 6),
      password: await hash(randomBytes(32).toString("hex"), 4),
    });
    mockEmails([email("\u212A" + local.slice(1))]);
    const result = await beginGithubLink(
      prefix + "kelvin",
      "token",
      undefined,
      preauth,
      "\u212A" + local.slice(1),
    );
    expect(result.kind).toBe("reject");
    expect(
      (await db.select().from(users).where(eq(users.id, id)))[0].githubId,
    ).toBeNull();
    expect(
      await db.select().from(githubLinks).where(eq(githubLinks.userId, id)),
    ).toHaveLength(0);
  });
  it("never matches a stored look-alike address that SQL lower() folds", async () => {
    const id = randomUUID();
    ids.push(id);
    const tail = "im-" + id.slice(0, 8) + "@example.invalid";
    await db.insert(users).values({
      id,
      email: "\u212A" + tail,
      username: "kim-" + id.slice(0, 6),
      password: await hash(randomBytes(32).toString("hex"), 4),
    });
    mockEmails([email("k" + tail)]);
    const result = await beginGithubLink(
      prefix + "kelvin-stored",
      "token",
      undefined,
      preauth,
      "k" + tail,
    );
    // Not even a password prompt for the look-alike account: a new account.
    expect(result.kind).toBe("signin");
    expect(result.kind === "signin" && result.user.id).not.toBe(id);
    if (result.kind === "signin") ids.push(result.user.id);
    expect(
      (await db.select().from(users).where(eq(users.id, id)))[0].githubId,
    ).toBeNull();
  });
  describe("accounts created by the old GitHub flow", () => {
    async function legacy(extra: Partial<typeof users.$inferInsert> = {}) {
      const id = randomUUID();
      ids.push(id);
      const [user] = await db
        .insert(users)
        .values({
          id,
          email: prefix + "-" + id.slice(0, 8) + "@example.invalid",
          username: "legacy-user-" + id.slice(0, 6),
          password: await hash(randomBytes(32).toString("hex"), 4),
          ...extra,
        })
        .returning();
      return user;
    }
    it("recognises only the old flow's username/id marker", () => {
      const id = "0a1b2c3d-1111-4222-8333-444455556666";
      expect(createdByLegacyGithub({ id, username: "ali-0a1b2c" })).toBe(true);
      expect(createdByLegacyGithub({ id, username: "ali-0a1b2d" })).toBe(false);
      expect(createdByLegacyGithub({ id, username: "ali0a1b2c" })).toBe(false);
      expect(createdByLegacyGithub({ id, username: "-0a1b2c" })).toBe(false);
      expect(
        createdByLegacyGithub({ id: "demo-user", username: "demo-demo-u" }),
      ).toBe(false);
      expect(
        createdByLegacyGithub({
          id: "0a1b2c3d-1111-1222-8333-444455556666",
          username: "ali-0a1b2c",
        }),
      ).toBe(false);
    });
    it("links once, without a password, when the verified primary email matches", async () => {
      const user = await legacy();
      mockEmails([
        email(prefix + "other@example.invalid", true, false),
        email(user.email.toUpperCase()),
      ]);
      const result = await beginGithubLink(
        prefix + "legacy",
        "token",
        undefined,
        preauth,
      );
      expect(result.kind).toBe("signin");
      expect(result.kind === "signin" && result.user.id).toBe(user.id);
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBe(prefix + "legacy");
      expect(
        await db
          .select()
          .from(githubLinks)
          .where(eq(githubLinks.userId, user.id)),
      ).toHaveLength(0);
      // One-time: a different GitHub account with the same email cannot take it over.
      mockEmails([email(user.email)]);
      expect(
        (
          await beginGithubLink(
            prefix + "legacy-2",
            "token",
            undefined,
            preauth,
          )
        ).kind,
      ).toBe("reject");
      // The linked GitHub id keeps signing in by id.
      expect((await beginGithubLink(prefix + "legacy")).kind).toBe("signin");
    });
    it("asks for the password when the match is only a verified secondary email", async () => {
      const user = await legacy();
      mockEmails([
        email(prefix + "primary@example.invalid"),
        email(user.email, true, false),
      ]);
      expect(
        (
          await beginGithubLink(
            prefix + "legacy-sec",
            "token",
            undefined,
            preauth,
          )
        ).kind,
      ).toBe("pending");
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
    it("links once when the account came from the public (non-primary) profile email", async () => {
      const user = await legacy();
      mockEmails([
        email(prefix + "primary@example.invalid"),
        email(user.email, true, false),
      ]);
      const result = await beginGithubLink(
        prefix + "legacy-public",
        "token",
        undefined,
        preauth,
        user.email.toUpperCase(),
      );
      expect(result.kind).toBe("signin");
      expect(result.kind === "signin" && result.user.id).toBe(user.id);
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBe(prefix + "legacy-public");
    });
    it("never treats a non-ASCII look-alike public email as the legacy address (V10)", async () => {
      // U+212A KELVIN SIGN lowercases to "k" with String#toLowerCase, so a
      // Unicode fold of the public profile email would equal the account email.
      // emailKey() returns null for it, so this must not auto-link.
      const address = "k" + prefix + "-v10@example.invalid";
      const user = await legacy({ email: address });
      mockEmails([
        email(prefix + "primary-v10@example.invalid"),
        email(address, true, false),
      ]);
      const result = await beginGithubLink(
        prefix + "legacy-kelvin-public",
        "token",
        undefined,
        preauth,
        "\u212A" + address.slice(1),
      );
      expect(result.kind).toBe("pending");
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
    it("asks for the password when the public profile email is not the account email", async () => {
      const user = await legacy();
      mockEmails([
        email(prefix + "public@example.invalid", true, false),
        email(user.email),
      ]);
      expect(
        (
          await beginGithubLink(
            prefix + "legacy-other-public",
            "token",
            undefined,
            preauth,
            prefix + "public@example.invalid",
          )
        ).kind,
      ).toBe("pending");
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
    it("never links from a public profile email that /user/emails does not verify", async () => {
      const user = await legacy();
      mockEmails([
        email(prefix + "primary@example.invalid"),
        email(user.email, false, false),
      ]);
      const result = await beginGithubLink(
        prefix + "legacy-public-unv",
        "token",
        undefined,
        preauth,
        user.email,
      );
      // Not matched to the legacy account; a new account is made from the
      // verified primary address instead.
      expect(result.kind === "signin" && result.user.email).toBe(
        prefix + "primary@example.invalid",
      );
      if (result.kind === "signin") ids.push(result.user.id);
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
    it("never links when the primary email is unverified", async () => {
      const user = await legacy();
      mockEmails([email(user.email, false, true)]);
      expect(
        (
          await beginGithubLink(
            prefix + "legacy-unv",
            "token",
            undefined,
            preauth,
          )
        ).kind,
      ).toBe("reject");
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
    it("asks registered accounts (no marker) for the password", async () => {
      const id = randomUUID();
      ids.push(id);
      await db.insert(users).values({
        id,
        email: prefix + "reg-" + id.slice(0, 8) + "@example.invalid",
        username: "registered-" + id.slice(0, 5) + "x",
        password: await hash(password, 4),
      });
      mockEmails([
        email(prefix + "reg-" + id.slice(0, 8) + "@example.invalid"),
      ]);
      expect(
        (await beginGithubLink(prefix + "reg", "token", undefined, preauth))
          .kind,
      ).toBe("pending");
    });
    it("does not trust an unverified primary even if the address is listed again as verified", async () => {
      const user = await legacy();
      mockEmails([
        email(user.email, false, true),
        email(user.email, true, false),
      ]);
      expect(
        (
          await beginGithubLink(
            prefix + "legacy-dup",
            "token",
            undefined,
            preauth,
          )
        ).kind,
      ).toBe("pending");
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
    it("rejects when the account is disabled or linked between the check and the one-time update", async () => {
      for (const [label, change] of [
        ["disabled", { disabled: true }],
        ["linked", { githubId: prefix + "someone-else" }],
      ] as const) {
        const user = await legacy();
        mockEmails([email(user.email)]);
        const update = db.update.bind(db);
        const spy = vi.spyOn(db, "update").mockImplementationOnce(((
          table: typeof users,
        ) => {
          const builder = update(table);
          const set = builder.set.bind(builder);
          builder.set = ((values: Parameters<typeof set>[0]) => {
            const query = set(values);
            const then = query.then.bind(query);
            query.then = ((ok, fail) =>
              db
                .update(users)
                .set(change)
                .where(eq(users.id, user.id))
                .then(() => then(ok, fail))) as typeof query.then;
            return query;
          }) as typeof builder.set;
          return builder;
        }) as unknown as typeof db.update);
        try {
          expect(
            (
              await beginGithubLink(
                prefix + "legacy-race-" + label,
                "token",
                undefined,
                preauth,
              )
            ).kind,
          ).toBe("reject");
        } finally {
          spy.mockRestore();
        }
        expect(
          (await db.select().from(users).where(eq(users.id, user.id)))[0]
            .githubId,
        ).toBe(label === "linked" ? prefix + "someone-else" : null);
      }
    });
    it("rejects disabled legacy accounts", async () => {
      const user = await legacy({ disabled: true });
      mockEmails([email(user.email)]);
      expect(
        (
          await beginGithubLink(
            prefix + "legacy-off",
            "token",
            undefined,
            preauth,
          )
        ).kind,
      ).toBe("reject");
      expect(
        (await db.select().from(users).where(eq(users.id, user.id)))[0]
          .githubId,
      ).toBeNull();
    });
  });
});
