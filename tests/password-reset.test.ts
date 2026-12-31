import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compare, hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { readFileSync } from "node:fs";
import { passwordProblem } from "../src/lib/password-reset";

it("applies the registration password rule", () => {
  expect(passwordProblem("short")).not.toBeNull();
  expect(passwordProblem("a".repeat(12))).toBeNull();
  // 37 Arabic letters are 74 UTF-8 bytes: over bcrypt's 72-byte limit.
  expect(passwordProblem("ب".repeat(37))).not.toBeNull();
});

it("keeps reset links out of search engines", () => {
  const robots = readFileSync("src/app/robots.ts", "utf8");
  expect(robots).toContain('"/ar/reset/"');
  expect(robots).toContain('"/en/reset/"');
});

const enabled = Boolean(process.env.DATABASE_URL);
describe.skipIf(!enabled)("password reset (Postgres)", async () => {
  const { db, sql } = await import("../src/db");
  const { users, passwordResets } = await import("../src/db/schema");
  const { issuePasswordReset, resetTarget, completePasswordReset } =
    await import("../src/lib/password-reset");
  const admin = "test-admin-" + randomUUID();
  const ids: string[] = [admin];
  const newUser = async (disabled = false) => {
    const id = "test-user-" + randomUUID();
    ids.push(id);
    await db.insert(users).values({
      id,
      email: `${id}@example.invalid`,
      username: id,
      password: await hash("old-password-123", 4),
      disabled,
    });
    return id;
  };
  const storedHash = async (id: string) =>
    (await db.select().from(users).where(eq(users.id, id)))[0].password;
  beforeAll(async () => {
    await db.insert(users).values({
      id: admin,
      email: `${admin}@example.invalid`,
      username: admin,
      password: "x",
      role: "admin",
    });
  });
  afterAll(async () => {
    await db.delete(users).where(inArray(users.id, ids));
    await sql.end();
  });

  it("sets the new password once and then refuses the link", async () => {
    const id = await newUser();
    const token = await issuePasswordReset(id, admin);
    expect((await resetTarget(token))?.userId).toBe(id);
    expect(await completePasswordReset(token, "new-password-456")).toBe(true);
    expect(await compare("new-password-456", await storedHash(id))).toBe(true);
    expect(await resetTarget(token)).toBeNull();
    expect(await completePasswordReset(token, "another-pass-789")).toBe(false);
    expect(await compare("new-password-456", await storedHash(id))).toBe(true);
  });

  it("stores only a hash of the token", async () => {
    const id = await newUser();
    const token = await issuePasswordReset(id, admin);
    const rows = await db
      .select()
      .from(passwordResets)
      .where(eq(passwordResets.userId, id));
    expect(rows).toHaveLength(1);
    expect(rows[0].tokenHash).not.toBe(token);
    expect(JSON.stringify(rows)).not.toContain(token);
  });

  it("a newer link cancels the older one", async () => {
    const id = await newUser();
    const first = await issuePasswordReset(id, admin);
    const second = await issuePasswordReset(id, admin);
    expect(await resetTarget(first)).toBeNull();
    expect(await completePasswordReset(first, "new-password-456")).toBe(false);
    expect(await completePasswordReset(second, "new-password-456")).toBe(true);
  });

  it("refuses an expired link", async () => {
    const id = await newUser();
    const token = await issuePasswordReset(id, admin);
    await db
      .update(passwordResets)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(passwordResets.userId, id));
    expect(await resetTarget(token)).toBeNull();
    expect(await completePasswordReset(token, "new-password-456")).toBe(false);
    expect(await compare("old-password-123", await storedHash(id))).toBe(true);
  });

  it("refuses a disabled account and keeps the link unspent", async () => {
    const id = await newUser();
    const token = await issuePasswordReset(id, admin);
    await db.update(users).set({ disabled: true }).where(eq(users.id, id));
    expect(await resetTarget(token)).toBeNull();
    expect(await completePasswordReset(token, "new-password-456")).toBe(false);
    expect(await compare("old-password-123", await storedHash(id))).toBe(true);
    const [row] = await db
      .select()
      .from(passwordResets)
      .where(eq(passwordResets.userId, id));
    expect(row.usedAt).toBeNull();
  });

  it("refuses malformed tokens and weak passwords", async () => {
    expect(await resetTarget("not-a-token")).toBeNull();
    expect(await completePasswordReset("../../x", "new-password-456")).toBe(
      false,
    );
    const id = await newUser();
    const token = await issuePasswordReset(id, admin);
    await expect(completePasswordReset(token, "short")).rejects.toThrow();
    expect(await resetTarget(token)).not.toBeNull();
  });

  it("lets only one of two simultaneous submissions win", async () => {
    const id = await newUser();
    const token = await issuePasswordReset(id, admin);
    const results = await Promise.all([
      completePasswordReset(token, "first-password-1"),
      completePasswordReset(token, "second-password-2"),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });
});
