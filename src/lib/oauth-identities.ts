import { randomUUID, randomBytes, createHash } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../db";
import {
  authIdentities,
  pendingAuthLinks,
  users,
  organizations,
} from "../db/schema";
import { slugify } from "./utils";
import { rateLimit } from "./api-keys";
import { emailKey } from "./github-link";
import type { SocialProvider } from "./oauth-config";
export const socialLinkCookie = "oauth-link";
export const socialLinkTtlMs = 600000;
// Pre-auth browser nonce, as in #10's GitHub flow: a random HttpOnly cookie
// set by socialLogin *before* the redirect to Google/Apple. The pending link's
// stored hash covers token + this nonce, so the link only works in the browser
// that started the sign-in, never from a cookie jar holding just the token.
export const socialLinkBindingCookie = "oauth-link-bind";
export const socialBindingTtlMs = 900000;
export const newSocialBinding = () => randomBytes(32).toString("hex");
const opaqueBinding = /^[a-f0-9]{64}$/;
export const tokenHash = (token: string, binding: string) =>
  createHash("sha256").update(`${token}.${binding}`).digest("hex");
export function socialClaims(
  provider: SocialProvider,
  profile: Record<string, unknown>,
) {
  const subject = typeof profile.sub === "string" ? profile.sub : "";
  // ASCII-only case folding, like emailKey in github-link.ts: String#toLowerCase
  // folds look-alikes such as U+212A KELVIN SIGN into "k" (and Turkish U+0130
  // into "i" + combining dot), which could match a different local account.
  const email =
    typeof profile.email === "string"
      ? profile.email.replace(/[A-Z]/g, (c) => c.toLowerCase())
      : "";
  const verified =
    profile.email_verified === true ||
    (provider === "apple" && profile.email_verified === "true");
  const appleUser = profile.user as
    { name?: { firstName?: string; lastName?: string } } | undefined;
  const name =
    provider === "apple"
      ? [appleUser?.name?.firstName, appleUser?.name?.lastName]
          .filter((v) => typeof v === "string")
          .join(" ")
      : typeof profile.name === "string"
        ? profile.name
        : "";
  return {
    subject,
    email,
    verified,
    name,
    isPrivateRelay: email.endsWith("@privaterelay.appleid.com"),
  };
}
export async function resolveSocialIdentity(
  provider: SocialProvider,
  profile: Record<string, unknown>,
  binding?: string,
) {
  const claims = socialClaims(provider, profile);
  if (!claims.subject) return null;
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ identity: authIdentities, user: users })
      .from(authIdentities)
      .innerJoin(users, eq(users.id, authIdentities.userId))
      .where(
        and(
          eq(authIdentities.provider, provider),
          eq(authIdentities.subject, claims.subject),
        ),
      );
    if (existing) {
      if (existing.user.disabled) return null;
      await tx
        .update(authIdentities)
        .set({ lastLoginAt: new Date() })
        .where(eq(authIdentities.id, existing.identity.id));
      return { user: existing.user };
    }
    // Same ASCII-only rule as emailKey (github-link.ts): a non-ASCII address
    // (e.g. U+212A KELVIN SIGN, Cyrillic look-alikes) never links to or creates
    // a local account. Rejected like an unverified email (sign-in denied).
    if (
      !claims.verified ||
      emailKey(claims.email) === null ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(claims.email)
    )
      return null;
    const [local] = await tx
      .select()
      .from(users)
      .where(eq(users.email, claims.email));
    if (local) {
      if (local.disabled) return null;
      // No pre-auth nonce from the browser that started the flow: no link.
      if (!binding || !opaqueBinding.test(binding)) return null;
      const token = randomBytes(32).toString("base64url");
      await tx.insert(pendingAuthLinks).values({
        tokenHash: tokenHash(token, binding),
        provider,
        subject: claims.subject,
        email: claims.email,
        isPrivateRelay: claims.isPrivateRelay,
        userId: local.id,
        expiresAt: new Date(Date.now() + socialLinkTtlMs),
      });
      return { pending: token, binding };
    }
    const id = randomUUID();
    const base = (
      slugify(claims.name || claims.email.split("@")[0]) || "user"
    ).slice(0, 40);
    let username = "";
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = `${base}-${randomBytes(6).toString("hex")}`;
      if (
        (
          await tx
            .select()
            .from(organizations)
            .where(eq(organizations.slug, candidate))
        ).length ||
        (await tx.select().from(users).where(eq(users.username, candidate)))
          .length
      )
        continue;
      username = candidate;
      break;
    }
    if (!username) return null;
    const [user] = await tx
      .insert(users)
      .values({
        id,
        email: claims.email,
        username,
        name: claims.name,
        password: await hash(randomBytes(48).toString("hex"), 12),
      })
      .returning();
    await tx.insert(authIdentities).values({
      id: randomUUID(),
      provider,
      subject: claims.subject,
      userId: id,
      email: claims.email,
      emailVerified: true,
      isPrivateRelay: claims.isPrivateRelay,
    });
    return { user };
  });
}
export async function confirmSocialLink(
  token: string,
  binding: string,
  password: string,
) {
  if (
    !/^[\w-]{43}$/.test(token) ||
    !opaqueBinding.test(binding) ||
    Buffer.byteLength(password) > 72
  )
    return null;
  const digest = tokenHash(token, binding);
  const [pending] = await db
    .select()
    .from(pendingAuthLinks)
    .where(eq(pendingAuthLinks.tokenHash, digest));
  if (!pending || !(await rateLimit(`oauth-link:${pending.userId}`)).allowed)
    return null;
  return db.transaction(async (tx) => {
    // Serialize password checks and consumption; successful confirmation is single-use.
    const [link] = await tx
      .select()
      .from(pendingAuthLinks)
      .where(
        and(
          eq(pendingAuthLinks.tokenHash, digest),
          gt(pendingAuthLinks.expiresAt, new Date()),
        ),
      )
      .for("update");
    if (!link) return null;
    const [user] = await tx
      .select()
      .from(users)
      .where(eq(users.id, link.userId))
      .for("update");
    if (
      !user ||
      user.disabled ||
      user.email !== link.email ||
      !(await compare(password, user.password))
    )
      return null;
    const [identity] = await tx
      .insert(authIdentities)
      .values({
        id: randomUUID(),
        provider: link.provider,
        subject: link.subject,
        userId: user.id,
        email: link.email,
        emailVerified: true,
        isPrivateRelay: link.isPrivateRelay,
      })
      .onConflictDoNothing()
      .returning();
    await tx
      .delete(pendingAuthLinks)
      .where(eq(pendingAuthLinks.tokenHash, digest));
    return identity ? user : null;
  });
}
