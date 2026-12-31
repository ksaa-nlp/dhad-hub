import { hash } from "bcryptjs";
import { and, eq, gt, isNull, TransactionRollbackError } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { hashKey } from "@/lib/utils";

// Self-service email recovery needs a mail provider the platform does not
// have yet, so an administrator issues the link and hands it to the user.
export const resetTtlMs = 24 * 60 * 60 * 1000;

// Same rule as registration: bcrypt only reads the first 72 bytes.
export function passwordProblem(password: string) {
  if (password.length < 12) return "Password must be at least 12 characters";
  if (Buffer.byteLength(password, "utf8") > 72)
    return "Password must be at most 72 bytes";
  return null;
}

const tokenShape = /^[a-f0-9]{64}$/;

// Issues a new link and invalidates any earlier unused ones for the user.
export async function issuePasswordReset(userId: string, adminId: string) {
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(passwordResets)
      .set({ usedAt: now })
      .where(
        and(eq(passwordResets.userId, userId), isNull(passwordResets.usedAt)),
      );
    await tx.insert(passwordResets).values({
      tokenHash: hashKey(token),
      userId,
      createdBy: adminId,
      expiresAt: new Date(now.getTime() + resetTtlMs),
    });
  });
  return token;
}

// The account a token may reset, or null when it is unknown, used, expired,
// or belongs to a disabled account.
export async function resetTarget(token: string) {
  if (!tokenShape.test(token)) return null;
  const [row] = await db
    .select({ userId: users.id, username: users.username })
    .from(passwordResets)
    .innerJoin(users, eq(users.id, passwordResets.userId))
    .where(
      and(
        eq(passwordResets.tokenHash, hashKey(token)),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, new Date()),
        eq(users.disabled, false),
      ),
    )
    .limit(1);
  return row ?? null;
}

// Sets the new password and spends the token in one transaction. Claiming the
// token with a conditional UPDATE means two concurrent submissions cannot
// both succeed. Returns false when the token is no longer valid.
export async function completePasswordReset(token: string, password: string) {
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  if (!tokenShape.test(token)) return false;
  const passwordHash = await hash(password, 12);
  try {
    return await spend(token, passwordHash);
  } catch (e) {
    // Rolled back because the account was disabled mid-flight.
    if (e instanceof TransactionRollbackError) return false;
    throw e;
  }
}
function spend(token: string, passwordHash: string) {
  return db.transaction(async (tx) => {
    const now = new Date();
    const [claimed] = await tx
      .update(passwordResets)
      .set({ usedAt: now })
      .where(
        and(
          eq(passwordResets.tokenHash, hashKey(token)),
          isNull(passwordResets.usedAt),
          gt(passwordResets.expiresAt, now),
        ),
      )
      .returning({ userId: passwordResets.userId });
    if (!claimed) return false;
    const [updated] = await tx
      .update(users)
      .set({ password: passwordHash })
      .where(and(eq(users.id, claimed.userId), eq(users.disabled, false)))
      .returning({ id: users.id });
    if (!updated) tx.rollback();
    return true;
  });
}
