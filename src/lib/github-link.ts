import { createHash, randomBytes, randomUUID } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "../db";
import { githubLinks, users } from "../db/schema";
import { rateLimit } from "./api-keys";
import { slugify } from "./utils";

export const githubLinkCookie = "dhad-github-link";
// Pre-auth browser nonce: a random HttpOnly cookie set by githubLogin *before*
// the redirect to GitHub. The pending link's stored hash covers token + this
// nonce, so a link (or a forwarded callback) only works in the browser that
// started the sign-in, and never without it.
export const githubLinkBindingCookie = "dhad-github-link-bind";
export const githubBindingTtlMs = 900000;
export const newGithubBinding = () => randomBytes(32).toString("hex");
export const githubLinkTtlMs = 600000;
const opaque = /^[a-f0-9]{64}$/;
const tokenHash = (token: string, binding: string) =>
  createHash("sha256").update(`${token}.${binding}`).digest("hex");
// Accounts created by the pre-provider-id GitHub flow (before github_id
// existed) got `slug + "-" + id.slice(0, 6)` as an immutable username, a
// random UUIDv4 id and a random password nobody knows. Registration chooses the
// username before the server generates the id, so a self-registered account
// matches this only by chance (1 in 16^6) and cannot choose to.
const uuidV4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export function createdByLegacyGithub(user: { id: string; username: string }) {
  return (
    uuidV4.test(user.id) &&
    user.username.length > 7 &&
    user.username.endsWith("-" + user.id.slice(0, 6))
  );
}
type GithubEmail = { email: string; verified: boolean; primary: boolean };
// Comparison key for an email address: ASCII-only case folding, and only for
// printable-ASCII addresses. String#toLowerCase (and NFKC) fold look-alikes
// such as U+212A KELVIN SIGN into "k", so a GitHub address "\u212Aim@x" would
// otherwise match the local account "kim@x". Non-ASCII addresses never match
// or create a local account (null key).
export function emailKey(address: unknown) {
  if (
    typeof address !== "string" ||
    !/^[\x21-\x7e]+@[\x21-\x7e]+$/.test(address)
  )
    return null;
  return address.replace(/[A-Z]/g, (c) => c.toLowerCase());
}
export function verifiedGithubEmail(emails: GithubEmail[]) {
  const verified = emails.filter(
    (e) => e.verified === true && emailKey(e.email) !== null,
  );
  return (
    emailKey(
      (verified.find((e) => e.primary === true) || verified[0])?.email,
    ) ?? undefined
  );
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
  binding?: string,
  profileEmail?: string | null,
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
  const verified = [
    ...new Set(
      emails
        .filter((e: GithubEmail) => e.verified === true)
        .map((e: GithubEmail) => emailKey(e.email))
        .filter((key): key is string => key !== null),
    ),
  ];
  // SQL lower() narrows the candidates; the exact ASCII key decides.
  const local = (
    await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) in ${verified}`)
  ).find((u) => verified.includes(emailKey(u.email) ?? ""));
  if (githubDecision(false, true, Boolean(local)) === "pending" && local) {
    if (local.disabled || local.githubId) return { kind: "reject" } as const;
    // The address the old flow created the account from: Auth.js's GitHub
    // profile email, i.e. the *public* profile email first, else the primary
    // address from /user/emails. It must equal the account email, which only
    // matched because it is verified in /user/emails.
    const primary = emails.find(
      (e: GithubEmail) => e.primary === true && e.verified === true,
    );
    const legacyEmail = profileEmail
      ? emailKey(profileEmail)
      : emailKey(primary?.email);
    if (
      legacyEmail &&
      // local.email is one of the verified keys, so this also verifies it.
      emailKey(local.email) === legacyEmail &&
      createdByLegacyGithub(local)
    ) {
      // One-time upgrade of an account the old GitHub flow created: it has no
      // usable password, so a password prompt would lock it out. Requires the
      // address that flow used (public, else primary) to be verified and equal
      // to the account email. Never an email backfill for other accounts.
      const [linked] = await db
        .update(users)
        .set({ githubId })
        .where(
          and(
            eq(users.id, local.id),
            isNull(users.githubId),
            eq(users.disabled, false),
          ),
        )
        .returning();
      return linked
        ? ({ kind: "signin", user: linked } as const)
        : ({ kind: "reject" } as const);
    }
    // No pre-auth nonce from the browser that started the flow: no link.
    if (!binding || !opaque.test(binding)) return { kind: "reject" } as const;
    const token = randomBytes(32).toString("hex");
    await db.insert(githubLinks).values({
      tokenHash: tokenHash(token, binding),
      userId: local.id,
      githubId,
      expiresAt: new Date(Date.now() + githubLinkTtlMs),
    });
    return { kind: "pending", token, binding } as const; // binding = pre-auth nonce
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
export async function confirmGithubLink(
  token: string,
  binding: string,
  password: string,
) {
  if (
    !opaque.test(token) ||
    !opaque.test(binding) ||
    Buffer.byteLength(password, "utf8") > 72
  )
    return null;
  const digest = tokenHash(token, binding);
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
