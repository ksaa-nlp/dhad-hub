import { createHash, randomBytes, randomUUID } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "../db";
import { githubLinks, users } from "../db/schema";
import { rateLimit } from "./api-keys";
import { slugify } from "./utils";

export const githubLinkCookie = "dhad-github-link";
const tokenHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
type GithubEmail = { email: string; verified: boolean; primary: boolean };
export function verifiedGithubEmail(emails: GithubEmail[]) {
  const verified = emails.filter(
    (e) => e.verified === true && typeof e.email === "string" && e.email,
  );
  return (
    verified.find((e) => e.primary === true) || verified[0]
  )?.email.toLowerCase();
}
export function githubDecision(
  known: boolean,
  verifiedEmail: boolean,
  local: boolean,
) {
  return known
    ? "signin"
    : !verifiedEmail
      ? "reject"
      : local
        ? "pending"
        : "create";
}
export async function beginGithubLink(
  githubId: string,
  accessToken?: string,
  name?: string | null,
) {
  if (!githubId) return { kind: "reject" } as const;
  const [known] = await db
    .select()
    .from(users)
    .where(eq(users.githubId, githubId));
  if (known)
    return known.disabled
      ? ({ kind: "reject" } as const)
      : ({ kind: "signin", user: known } as const);
  if (!accessToken) return { kind: "reject" } as const;
  const response = await fetch("https://api.github.com/user/emails", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "dhad-hub",
    },
    cache: "no-store",
  });
  if (!response.ok) return { kind: "reject" } as const;
  const emails = await response.json();
  if (!Array.isArray(emails)) return { kind: "reject" } as const;
  const email = verifiedGithubEmail(emails);
  if (!email) return { kind: "reject" } as const;
  // Match any verified address, even when it is not the primary address.
  const verified = emails
    .filter(
      (e: GithubEmail) => e.verified === true && typeof e.email === "string",
    )
    .map((e: GithubEmail) => e.email.toLowerCase());
  const [local] = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) in ${verified}`);
  if (githubDecision(false, true, Boolean(local)) === "pending") {
    if (local.disabled || local.githubId) return { kind: "reject" } as const;
    const token = randomBytes(32).toString("hex");
    await db.insert(githubLinks).values({
      tokenHash: tokenHash(token),
      userId: local.id,
      githubId,
      expiresAt: new Date(Date.now() + 600000),
    });
    return { kind: "pending", token } as const;
  }
  const id = randomUUID();
  const [created] = await db
    .insert(users)
    .values({
      id,
      email,
      githubId,
      username:
        (slugify(name || email.split("@")[0]) || "user") + "-" + id.slice(0, 6),
      password: await hash(randomBytes(32).toString("hex"), 12),
    })
    .onConflictDoNothing()
    .returning();
  // A concurrent insert must never fall back to signing in by email.
  return created
    ? ({ kind: "signin", user: created } as const)
    : ({ kind: "reject" } as const);
}
export async function confirmGithubLink(token: string, password: string) {
  if (!/^[a-f0-9]{64}$/.test(token) || Buffer.byteLength(password, "utf8") > 72)
    return null;
  const digest = tokenHash(token);
  const [pending] = await db
    .select()
    .from(githubLinks)
    .where(
      and(
        eq(githubLinks.tokenHash, digest),
        gt(githubLinks.expiresAt, new Date()),
      ),
    );
  if (!pending || !(await rateLimit("github-link:" + pending.userId)).allowed)
    return null;
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select()
      .from(users)
      .where(eq(users.id, pending.userId))
      .for("update");
    if (
      !user ||
      user.disabled ||
      user.githubId ||
      !(await compare(password, user.password))
    )
      return null;
    const [consumed] = await tx
      .delete(githubLinks)
      .where(
        and(
          eq(githubLinks.tokenHash, digest),
          gt(githubLinks.expiresAt, new Date()),
        ),
      )
      .returning();
    if (!consumed) return null;
    const [linked] = await tx
      .update(users)
      .set({ githubId: pending.githubId })
      .where(and(eq(users.id, user.id), isNull(users.githubId)))
      .returning();
    return linked || null;
  });
}
