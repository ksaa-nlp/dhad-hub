import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import { compare } from "bcryptjs";
import { cookies, headers } from "next/headers";
import {
  beginGithubLink,
  confirmGithubLink,
  githubLinkBindingCookie,
  githubLinkCookie,
  githubLinkTtlMs,
} from "./github-link";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";
export const { handlers, auth, signIn, signOut } = NextAuth((request) => ({
  trustHost: true,
  providers: [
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
    async signIn({ user, account }) {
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
            const h = await headers();
            const options = {
              httpOnly: true,
              sameSite: "lax",
              maxAge: githubLinkTtlMs / 1000,
              path: "/",
              secure:
                request?.url.startsWith("https:") ||
                h.get("x-forwarded-proto") === "https" ||
                (
                  process.env.AUTH_URL ||
                  process.env.NEXTAUTH_URL ||
                  ""
                ).startsWith("https:"),
            } as const;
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
}));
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
