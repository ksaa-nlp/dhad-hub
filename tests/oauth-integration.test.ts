import { afterAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { eq, like } from "drizzle-orm";
import { db, sql } from "../src/db";
import { users, pendingAuthLinks, authIdentities } from "../src/db/schema";
import {
  resolveSocialIdentity as resolveWithBinding,
  confirmSocialLink,
  tokenHash,
} from "../src/lib/oauth-identities";
// Pre-auth browser nonce of the browser that started the sign-in.
const bind = "b".repeat(64);
const resolveSocialIdentity = (
  provider: "google" | "apple",
  profile: Record<string, unknown>,
) => resolveWithBinding(provider, profile, bind);
const prefix = `oauth-${randomUUID()}`;
describe.skipIf(!process.env.DATABASE_URL)(
  "OAuth identity transactions",
  () => {
    afterAll(async () => {
      await db.delete(users).where(like(users.email, `${prefix}%`));
      await sql.end();
    });
    it("protects local accounts with password confirmation, expiry, and single-use consumption", async () => {
      const email = `${prefix}@example.com`;
      const id = randomUUID();
      await db.insert(users).values({
        id,
        email,
        username: prefix,
        password: await hash("correct-password", 4),
      });
      expect(
        await resolveSocialIdentity("google", {
          sub: prefix,
          email,
          email_verified: false,
        }),
      ).toBeNull();
      const result = await resolveSocialIdentity("google", {
        sub: prefix,
        email,
        email_verified: true,
      });
      expect(result).toHaveProperty("pending");
      expect(
        await db
          .select()
          .from(authIdentities)
          .where(eq(authIdentities.userId, id)),
      ).toHaveLength(0);
      const token = result!.pending!;
      expect(await confirmSocialLink(token, bind, "wrong")).toBeNull();
      await db
        .update(pendingAuthLinks)
        .set({ expiresAt: new Date(0) })
        .where(eq(pendingAuthLinks.tokenHash, tokenHash(token, bind)));
      expect(
        await confirmSocialLink(token, bind, "correct-password"),
      ).toBeNull();
      const fresh = (await resolveSocialIdentity("google", {
        sub: prefix,
        email,
        email_verified: true,
      }))!.pending!;
      expect(
        (await confirmSocialLink(fresh, bind, "correct-password"))?.id,
      ).toBe(id);
      expect(
        await confirmSocialLink(fresh, bind, "correct-password"),
      ).toBeNull();
      expect(
        (
          await resolveSocialIdentity("google", {
            sub: prefix,
            email: "changed@example.com",
            email_verified: false,
          })
        )?.user?.id,
      ).toBe(id);
      await db.update(users).set({ disabled: true }).where(eq(users.id, id));
      expect(
        await resolveSocialIdentity("google", {
          sub: prefix,
          email,
          email_verified: true,
        }),
      ).toBeNull();
    });
    it("never links or creates an account from a non-ASCII (look-alike) email", async () => {
      const local = `${prefix}-kim@example.com`;
      const id = randomUUID();
      await db.insert(users).values({
        id,
        email: local,
        username: prefix + "-kim",
        password: await hash("correct-password", 4),
      });
      const lookalikes = [
        // U+212A KELVIN SIGN for "k"
        `${prefix}-\u212Aim@example.com`,
        // Cyrillic U+0430 for "a" in the domain
        `${prefix}-kim@ex\u0430mple.com`,
        // Turkish U+0130 dotted capital I
        `${prefix}-k\u0130m@example.com`,
      ];
      for (const [i, email] of lookalikes.entries()) {
        for (const provider of ["google", "apple"] as const) {
          const sub = `${prefix}-lookalike-${provider}-${i}`;
          expect(
            await resolveSocialIdentity(provider, {
              sub,
              email,
              email_verified: true,
            }),
          ).toBeNull();
          expect(
            await db
              .select()
              .from(authIdentities)
              .where(eq(authIdentities.subject, sub)),
          ).toHaveLength(0);
        }
        expect(
          await db.select().from(users).where(eq(users.email, email)),
        ).toHaveLength(0);
      }
      expect(
        await db
          .select()
          .from(pendingAuthLinks)
          .where(eq(pendingAuthLinks.userId, id)),
      ).toHaveLength(0);
      // ASCII control: the same address in ASCII still reaches the account
      // (password-confirmed pending link, never a silent sign-in).
      const control = await resolveSocialIdentity("google", {
        sub: `${prefix}-lookalike-control`,
        email: local.toUpperCase(),
        email_verified: true,
      });
      expect(control && "pending" in control).toBe(true);
    });
    it("creates verified users and keeps Apple relay identities independent of other addresses", async () => {
      const email = `${prefix}-relay@privaterelay.appleid.com`;
      const result = await resolveSocialIdentity("apple", {
        sub: prefix + "relay",
        email,
        email_verified: "true",
        user: { name: { firstName: "First", lastName: "Last" } },
      });
      expect(result?.user?.email).toBe(email);
      expect(result?.user?.name).toBe("First Last");
      const [identity] = await db
        .select()
        .from(authIdentities)
        .where(eq(authIdentities.userId, result!.user!.id));
      expect(identity.isPrivateRelay).toBe(true);
      expect(identity.emailVerified).toBe(true);
      expect(
        (
          await resolveSocialIdentity("apple", {
            sub: prefix + "relay",
            email: prefix + "@other.com",
          })
        )?.user?.id,
      ).toBe(result!.user!.id);
    });
  },
);
