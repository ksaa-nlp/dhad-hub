import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import { customFetch } from "next-auth";
import { cookies } from "next/headers";
import {
  providerEnabled,
  appleSecret,
  googleChecks,
  appleChecks,
  checkCookies,
  verifiedFetch,
} from "./oauth-config";
import { resolveSocialIdentity, confirmSocialLink } from "./oauth-identities";
import GitHub from "next-auth/providers/github";
import { compare, hash } from "bcryptjs";
import { randomUUID, randomBytes } from "node:crypto";
import { slugify } from "./utils";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";
export const { handlers, auth, signIn, signOut } = NextAuth((request) => ({
  trustHost: true,
  cookies: checkCookies(
    new URL(process.env.AUTH_URL || request?.url || "http://localhost")
      .protocol === "https:",
  ),
  providers: [
    ...(providerEnabled("google")
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            checks: [...googleChecks],
            [customFetch]: verifiedFetch("google"),
          }),
        ]
      : []),
    ...(providerEnabled("apple")
      ? [
          Apple({
            clientId: process.env.AUTH_APPLE_ID,
            clientSecret: appleSecret(),
            checks: [...appleChecks],
            authorization: {
              params: { scope: "name email", response_mode: "form_post" },
            },
            [customFetch]: verifiedFetch("apple"),
          }),
        ]
      : []),
    Credentials({
      id: "oauth-link",
      credentials: { token: {}, password: {} },
      async authorize(c) {
        const u = await confirmSocialLink(
          String(c.token || ""),
          String(c.password || ""),
        );
        return u ? { id: u.id, email: u.email, name: u.username } : null;
      },
    }),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(c) {
        if (Buffer.byteLength(String(c.password), "utf8") > 72) return null;
        const [u] = await db
          .select()
          .from(users)
          .where(eq(users.email, String(c.email).toLowerCase()));
        if (
          !u ||
          u.disabled ||
          !(await compare(String(c.password), u.password))
        )
          return null;
        return { id: u.id, email: u.email, name: u.username };
      },
    }),
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
      ? [GitHub]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" || account?.provider === "apple") {
        const result = await resolveSocialIdentity(
          account.provider,
          profile || {},
        );
        if (!result) return false;
        if ("pending" in result) {
          const jar = await cookies();
          const lang = jar.get("oauth-lang")?.value === "en" ? "en" : "ar";
          jar.set("oauth-link", result.pending!, {
            httpOnly: true,
            secure: process.env.AUTH_URL?.startsWith("https://") || false,
            sameSite: "lax",
            path: "/",
            maxAge: 600,
          });
          return `/${lang}/login/link`;
        }
        user.id = result.user.id;
        user.email = result.user.email;
        user.name = result.user.username;
      }
      if (account?.provider === "github") {
        if (!user.email) return false;
        const email = user.email.toLowerCase();
        let [stored] = await db
          .select()
          .from(users)
          .where(eq(users.email, email));
        if (!stored) {
          const id = randomUUID();
          await db
            .insert(users)
            .values({
              id,
              email,
              username:
                (slugify(user.name || email.split("@")[0]) || "user") +
                "-" +
                id.slice(0, 6),
              password: await hash(randomBytes(32).toString("hex"), 12),
            })
            .onConflictDoNothing();
          [stored] = await db
            .select()
            .from(users)
            .where(eq(users.email, email));
        }
        if (!stored || stored.disabled) return false;
        user.id = stored.id;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.sub!;
      return session;
    },
  },
}));
export async function currentUser() {
  const session = await auth();
  if (!session?.user) return null;
  const [user] = await db
    .select()
    .from(users)
    .where(
      session.user.id
        ? eq(users.id, session.user.id)
        : eq(users.email, session.user.email || ""),
    );
  return user && !user.disabled ? user : null;
}
