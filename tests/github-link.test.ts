import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, sql } from "../src/db";
import { githubLinks, users } from "../src/db/schema";
import {
  beginGithubLink,
  confirmGithubLink,
  githubDecision,
  verifiedGithubEmail,
} from "../src/lib/github-link";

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
        email("unverified", false),
        email("First", true, false),
        email("Primary"),
      ]),
    ).toBe("primary");
    expect(
      verifiedGithubEmail([
        email("unverified", false),
        email("First", true, false),
      ]),
    ).toBe("first");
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
    const result = await beginGithubLink(prefix + "pending", "oauth-token");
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
    expect(await confirmGithubLink(result.token, "wrong")).toBeNull();
    expect(
      await confirmGithubLink(
        (result.token[0] === "0" ? "1" : "0") + result.token.slice(1),
        password,
      ),
    ).toBeNull();
    const linked = await confirmGithubLink(result.token, password);
    expect(linked?.id).toBe(user.id);
    expect(linked?.githubId).toBe(prefix + "pending");
    expect(await confirmGithubLink(result.token, password)).toBeNull();
  });
  it("rejects expired tokens", async () => {
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(prefix + "expired", "token");
    if (result.kind !== "pending") throw new Error("Expected pending");
    await db
      .update(githubLinks)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(githubLinks.userId, user.id));
    expect(await confirmGithubLink(result.token, password)).toBeNull();
  });
  it("rate limits confirmation by user", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "1");
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(prefix + "limited", "token");
    if (result.kind !== "pending") throw new Error("Expected pending");
    expect(await confirmGithubLink(result.token, "wrong")).toBeNull();
    expect(await confirmGithubLink(result.token, password)).toBeNull();
  });
  it("never links or creates with unverified email", async () => {
    const user = await local();
    mockEmails([email(user.email, false)]);
    expect((await beginGithubLink(prefix + "unverified", "token")).kind).toBe(
      "reject",
    );
    mockEmails([email(prefix + "new@example.invalid", false)]);
    expect(
      (await beginGithubLink(prefix + "unverified-new", "token")).kind,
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
    expect((await beginGithubLink(prefix + "disabled", "token")).kind).toBe(
      "reject",
    );
    await db
      .update(users)
      .set({ disabled: false, githubId: prefix + "other" })
      .where(eq(users.id, user.id));
    expect((await beginGithubLink(prefix + "different", "token")).kind).toBe(
      "reject",
    );
  });
  it("consumes a pending token only once under concurrent confirmations", async () => {
    const user = await local();
    mockEmails([email(user.email)]);
    const result = await beginGithubLink(prefix + "concurrent", "token");
    if (result.kind !== "pending") throw new Error("Expected pending");
    const results = await Promise.all([
      confirmGithubLink(result.token, password),
      confirmGithubLink(result.token, password),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });
});
