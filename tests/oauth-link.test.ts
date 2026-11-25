import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { createHash, randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { eq, like } from "drizzle-orm";
import { db, sql } from "../src/db";
import { authIdentities, pendingAuthLinks, users } from "../src/db/schema";
import {
  confirmSocialLink,
  resolveSocialIdentity as resolveWithBinding,
  socialLinkTtlMs,
  tokenHash,
} from "../src/lib/oauth-identities";
// Pre-auth browser nonce of the browser that started the sign-in.
const bind = "b".repeat(64);
const resolveSocialIdentity = (
  provider: "google" | "apple",
  profile: Record<string, unknown>,
) => resolveWithBinding(provider, profile, bind);

const prefix = `oauth-link-${randomUUID()}`;
const password = "correct-password";
let sequence = 0;
async function local(extra: Partial<typeof users.$inferInsert> = {}) {
  const id = `${prefix}-${++sequence}`;
  const [user] = await db
    .insert(users)
    .values({
      id,
      email: `${id}@example.com`,
      username: id,
      password: await hash(password, 4),
      ...extra,
    })
    .returning();
  return user;
}
async function pending(user: { email: string }, subject = randomUUID()) {
  const result = await resolveSocialIdentity("google", {
    sub: `${prefix}-${subject}`,
    email: user.email,
    email_verified: true,
  });
  if (!result || !("pending" in result) || !result.pending)
    throw new Error("Expected pending");
  return result.pending;
}
const identities = (userId: string) =>
  db.select().from(authIdentities).where(eq(authIdentities.userId, userId));

describe.skipIf(!process.env.DATABASE_URL)("OAuth link confirmation", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  afterAll(async () => {
    await db.delete(users).where(like(users.id, `${prefix}%`));
    await sql`delete from rate_limits where id like ${"oauth-link:" + prefix + "%"}`;
    await sql.end();
  });
  it("never creates a pending link for a disabled local account", async () => {
    const user = await local({ disabled: true });
    expect(
      await resolveSocialIdentity("google", {
        sub: `${prefix}-disabled`,
        email: user.email,
        email_verified: true,
      }),
    ).toBeNull();
    expect(
      await db
        .select()
        .from(pendingAuthLinks)
        .where(eq(pendingAuthLinks.userId, user.id)),
    ).toHaveLength(0);
  });
  it("stores a 10-minute link and only the token hash", async () => {
    const user = await local();
    const token = await pending(user);
    expect(token).toMatch(/^[\w-]{43}$/);
    const [row] = await db
      .select()
      .from(pendingAuthLinks)
      .where(eq(pendingAuthLinks.userId, user.id));
    expect(row.tokenHash).toBe(tokenHash(token, bind));
    expect(socialLinkTtlMs).toBe(600000);
    expect(+row.expiresAt - Date.now()).toBeGreaterThan(590000);
    expect(+row.expiresAt - Date.now()).toBeLessThanOrEqual(600000);
  });
  it("rejects malformed tokens and long passwords before touching the database", async () => {
    const select = vi.spyOn(db, "select");
    for (const token of [
      "",
      "x",
      "a".repeat(42),
      "a".repeat(44),
      "a".repeat(42) + ".",
    ])
      expect(await confirmSocialLink(token, bind, password)).toBeNull();
    expect(
      await confirmSocialLink("a".repeat(43), bind, "p".repeat(73)),
    ).toBeNull();
    expect(select).not.toHaveBeenCalled();
  });
  it("rate limits confirmation attempts per account", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "1");
    const user = await local();
    const token = await pending(user);
    expect(await confirmSocialLink(token, bind, "wrong")).toBeNull();
    expect(await confirmSocialLink(token, bind, password)).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
  });
  it("rejects a link that expired a minute ago", async () => {
    const user = await local();
    const token = await pending(user);
    await db
      .update(pendingAuthLinks)
      .set({ expiresAt: new Date(Date.now() - 60000) })
      .where(eq(pendingAuthLinks.tokenHash, tokenHash(token, bind)));
    expect(await confirmSocialLink(token, bind, password)).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
  });
  it("rejects when the account email changed after the link was created", async () => {
    const user = await local();
    const token = await pending(user);
    await db
      .update(users)
      .set({ email: `${user.id}-changed@example.com` })
      .where(eq(users.id, user.id));
    expect(await confirmSocialLink(token, bind, password)).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
  });
  it("consumes the link on success so it cannot be replayed", async () => {
    const user = await local();
    const token = await pending(user);
    expect((await confirmSocialLink(token, bind, password))?.id).toBe(user.id);
    expect(
      await db
        .select()
        .from(pendingAuthLinks)
        .where(eq(pendingAuthLinks.tokenHash, tokenHash(token, bind))),
    ).toHaveLength(0);
    // Even with the identity removed, the same token is dead.
    await db.delete(authIdentities).where(eq(authIdentities.userId, user.id));
    expect(await confirmSocialLink(token, bind, password)).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
  });
  it("locks the pending link: a link consumed concurrently is not used", async () => {
    const user = await local();
    const token = await pending(user);
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    let locked!: () => void;
    const isLocked = new Promise<void>((r) => (locked = r));
    const other = sql.begin(async (tx) => {
      await tx`select 1 from pending_auth_links where token_hash = ${tokenHash(token, bind)} for update`;
      await tx`delete from pending_auth_links where token_hash = ${tokenHash(token, bind)}`;
      locked();
      await gate;
    });
    await isLocked;
    const confirming = confirmSocialLink(token, bind, password);
    await new Promise((r) => setTimeout(r, 500));
    release();
    await other;
    expect(await confirming).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
  });
  it("binds the pending link to the pre-auth nonce of the browser that started the sign-in", async () => {
    const user = await local();
    for (const binding of [undefined, "", "B".repeat(64), "b".repeat(63)]) {
      expect(
        await resolveWithBinding(
          "google",
          { sub: `${prefix}-unbound`, email: user.email, email_verified: true },
          binding,
        ),
      ).toBeNull();
    }
    expect(
      await db
        .select()
        .from(pendingAuthLinks)
        .where(eq(pendingAuthLinks.userId, user.id)),
    ).toHaveLength(0);
    const token = await pending(user);
    const [row] = await db
      .select()
      .from(pendingAuthLinks)
      .where(eq(pendingAuthLinks.userId, user.id));
    // The stored hash covers token + nonce: the token alone matches nothing.
    expect(row.tokenHash).not.toBe(
      createHash("sha256").update(token).digest("hex"),
    );
    // Another browser (other or no nonce cookie) cannot use the token, even
    // with the correct password; the link survives for the real browser.
    for (const other of ["c".repeat(64), "", "B".repeat(64)])
      expect(await confirmSocialLink(token, other, password)).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
    expect((await confirmSocialLink(token, bind, password))?.id).toBe(user.id);
    expect(await identities(user.id)).toHaveLength(1);
  });
  it("rejects confirmation when the account was disabled after the link was issued", async () => {
    const user = await local();
    const token = await pending(user);
    await db.update(users).set({ disabled: true }).where(eq(users.id, user.id));
    expect(await confirmSocialLink(token, bind, password)).toBeNull();
    expect(await identities(user.id)).toHaveLength(0);
  });
});
