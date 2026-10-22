import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import { compare, hash } from "bcryptjs";
import { randomUUID, randomBytes } from "node:crypto";
import { slugify } from "./utils";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";
export const { handlers, auth, signIn, signOut } = NextAuth({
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
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
      ? [GitHub]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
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
});
export async function currentUser() {
  const session = await auth();
  if (!session?.user?.email) return null;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, session.user.email));
  return user && !user.disabled ? user : null;
}
