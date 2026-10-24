import NextAuth, { customFetch } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import GitHub from "next-auth/providers/github";
import { compare } from "bcryptjs";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import {
  providerEnabled,
  appleSecret,
  googleChecks,
  appleChecks,
  checkCookies,
  expectedNonce,
  nonceCookieName,
  verifiedFetch,
  verifySignInToken,
} from "./oauth-config";
import {
  resolveSocialIdentity,
  confirmSocialLink,
  socialLinkBindingCookie,
  socialLinkCookie,
  socialLinkTtlMs,
} from "./oauth-identities";
import {
  beginGithubLink,
  confirmGithubLink,
  githubLinkBindingCookie,
  githubLinkCookie,
  githubLinkTtlMs,
} from "./github-link";
import { db } from "../db";
import { users } from "../db/schema";
export const { handlers, auth, signIn, signOut } = NextAuth((request) => {
  const https =
    new URL(process.env.AUTH_URL || request?.url || "http://localhost")
      .protocol === "https:";
  const linkCookie = async (maxAgeMs: number) => {
    const h = await headers();
    return {
      httpOnly: true,
      sameSite: "lax",
      maxAge: maxAgeMs / 1000,
      path: "/",
      secure:
        https ||
        Boolean(request?.url.startsWith("https:")) ||
        h.get("x-forwarded-proto") === "https" ||
        (process.env.NEXTAUTH_URL || "").startsWith("https:"),
    } as const;
  };
  return {
    trustHost: true,
    cookies: checkCookies(https),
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
            // Apple's built-in [customFetch] always wins the provider merge, so
            // the id_token is verified in the signIn callback below instead.
            Apple({
              clientId: process.env.AUTH_APPLE_ID,
              clientSecret: appleSecret(),
              checks: [...appleChecks],
              authorization: {
                params: { scope: "name email", response_mode: "form_post" },
              },
            }),
          ]
        : []),
      Credentials({
        id: "oauth-link",
        credentials: { token: {}, password: {} },
        async authorize(c) {
          try {
            const jar = await cookies();
            const u = await confirmSocialLink(
              String(c.token || ""),
              // Only the browser that started the sign-in holds this nonce.
              jar.get(socialLinkBindingCookie)?.value || "",
              String(c.password || ""),
            );
            if (!u) return null;
            jar.delete(socialLinkCookie);
            jar.delete(socialLinkBindingCookie);
            return { id: u.id, email: u.email, name: u.username };
          } catch {
            return null;
          }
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
      Credentials({
        id: "github-link",
        credentials: { password: {} },
        async authorize(c) {
          const jar = await cookies();
          try {
            const user = await confirmGithubLink(
              jar.get(githubLinkCookie)?.value || "",
              jar.get(githubLinkBindingCookie)?.value || "",
              String(c.password || ""),
            );
            if (!user) return null;
            jar.delete(githubLinkCookie);
            jar.delete(githubLinkBindingCookie);
            return { id: user.id, email: user.email, name: user.username };
          } catch {
            return null;
          }
        },
      }),
      ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
        ? [
            GitHub({
              authorization: { params: { scope: "read:user user:email" } },
            }),
          ]
        : []),
    ],
    callbacks: {
      async signIn({ user, account, profile }) {
        if (account?.provider === "google" || account?.provider === "apple") {
          const jar = await cookies();
          try {
            await verifySignInToken(
              account.provider,
              account.id_token,
              await expectedNonce(
                jar.get(nonceCookieName(https))?.value,
                https,
              ),
              profile?.sub,
            );
          } catch (error) {
            console.error(
              `${account.provider} id_token rejected:`,
              error instanceof Error ? error.message : "unknown",
            );
            return false;
          }
          const result = await resolveSocialIdentity(
            account.provider,
            profile || {},
            jar.get(socialLinkBindingCookie)?.value,
          );
          if (!result) return false;
          if ("pending" in result) {
            const lang = jar.get("oauth-lang")?.value === "en" ? "en" : "ar";
            jar.set(
              socialLinkCookie,
              result.pending!,
              await linkCookie(socialLinkTtlMs),
            );
            return `/${lang}/login/link`;
          }
          user.id = result.user.id;
          user.email = result.user.email;
          user.name = result.user.username;
        }
        if (account?.provider === "github") {
          try {
            const result = await beginGithubLink(
              account.providerAccountId,
              account.access_token,
              user.name,
              (await cookies()).get(githubLinkBindingCookie)?.value,
              user.email,
            );
            if (result.kind === "reject") return false;
            if (result.kind === "pending") {
              const jar = await cookies();
              const options = await linkCookie(githubLinkTtlMs);
              jar.set(githubLinkCookie, result.token, options);
              jar.set(githubLinkBindingCookie, result.binding, options);
              return `/${jar.get("dhad-github-lang")?.value === "en" ? "en" : "ar"}/login/link`;
            }
            user.id = result.user.id;
            user.email = result.user.email;
            user.name = result.user.username;
          } catch (error) {
            // A rejection is a normal outcome; only unexpected failures are logged
            // (error class only, never tokens or emails).
            console.error(
              "github sign-in failed:",
              error instanceof Error ? error.name : "unknown",
            );
            return false;
          }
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
  };
});
export async function currentUser() {
  const session = await auth();
  if (!session?.user?.id && !session?.user?.email) return null;
  const [user] = await db
    .select()
    .from(users)
    .where(
      session.user.id
        ? eq(users.id, session.user.id)
        : eq(users.email, session.user.email!),
    );
  return user && !user.disabled ? user : null;
}
