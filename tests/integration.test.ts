import { describe, it, expect, afterAll, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { db, sql } from "../src/db";
import { users, apiKeys } from "../src/db/schema";
import { hashKey, newKey } from "../src/lib/utils";
import { authenticateKey, rateLimit } from "../src/lib/api-keys";
import { publicContent } from "../src/lib/content";
import { hubSearch } from "../src/lib/queries";
import { eq } from "drizzle-orm";
const enabled = Boolean(process.env.DATABASE_URL);
if (!enabled)
  console.log("Postgres integration skipped: DATABASE_URL is not configured.");
describe.skipIf(!enabled)("Postgres integration", () => {
  const uid = "test-" + randomUUID();
  afterAll(async () => {
    await db.delete(apiKeys).where(eq(apiKeys.userId, uid));
    await db.delete(users).where(eq(users.id, uid));
    await sql.end();
  });
  it("runs migrations and idempotent seed then searches hub", async () => {
    execFileSync("pnpm", ["db:migrate"], { stdio: "pipe" });
    execFileSync("pnpm", ["db:seed"], { stdio: "pipe", timeout: 180000 });
    execFileSync("pnpm", ["db:seed"], { stdio: "pipe", timeout: 180000 });
    const result = await hubSearch({ q: "Mishkal" });
    // /ar shows the Arabic name; the English name stays searchable.
    expect(
      result.items.some((i) => i.id === "tool:Mishkal" && i.title === "مِشكال"),
    ).toBe(true);
    const [r] =
      await sql`select count(*)::int as n from items where id='tool:Mishkal'`;
    expect(r.n).toBe(1);
  }, 360000);
  it("filters and paginates typed articles and events in SQL", async () => {
    const ar = await publicContent("article", { language: "ar", limit: 1 });
    const next = await publicContent("article", {
      language: "ar",
      limit: 1,
      offset: 1,
    });
    expect(ar).toHaveLength(1);
    expect(ar[0].data.language).toBe("ar");
    expect(next[0].id).not.toBe(ar[0].id);
    expect(await publicContent("event", { from: "2099-01-01" })).toHaveLength(
      0,
    );
    expect(
      (await publicContent("event", { id: "example-event" }))[0].data.isExample,
    ).toBe(true);
  });
  it("authenticates hash and rejects wrong/revoked keys", async () => {
    await db.insert(users).values({
      id: uid,
      email: uid + "@example.invalid",
      username: uid,
      password: "unused",
    });
    const key = newKey();
    await db
      .insert(apiKeys)
      .values({ id: uid, userId: uid, name: "test", hash: key.hash });
    expect((await authenticateKey("Bearer " + key.key))?.user.id).toBe(uid);
    expect(await authenticateKey("Bearer dhad_wrong")).toBeNull();
    await db.delete(apiKeys).where(eq(apiKeys.id, uid));
    expect(await authenticateKey("Bearer " + key.key)).toBeNull();
  });
  it("limits atomically in a fixed window", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "2");
    const id = "rate-test-" + randomUUID();
    const results = await Promise.all([
      rateLimit(id),
      rateLimit(id),
      rateLimit(id),
    ]);
    expect(results.filter((x) => x.allowed)).toHaveLength(2);
    expect(
      results.find((x) => !x.allowed)?.headers["X-RateLimit-Remaining"],
    ).toBe("0");
    vi.unstubAllEnvs();
  });
  it("real article routes expose translated canonical and hreflang metadata", async () => {
    const { routeMetadata: generateMetadata } =
      await import("../src/lib/metadata");
    const meta = await generateMetadata({
      params: Promise.resolve({
        lang: "ar",
        path: ["articles", "مدخل-إلى-معالجة-اللغة-العربية"],
      }),
      searchParams: Promise.resolve({}),
    });
    expect(String(meta.alternates?.canonical)).toContain(
      encodeURIComponent("مدخل-إلى-معالجة-اللغة-العربية"),
    );
    expect(String(meta.alternates?.languages?.en)).toContain("/en/muqaffa/");
    expect(meta.openGraph).toHaveProperty("type", "article");
  });
  it("sitemap contains only public URLs", async () => {
    const { default: sitemap } = await import("../src/app/sitemap");
    const entries = await sitemap();
    expect(entries.some((e) => e.url.includes("/muqaffa/"))).toBe(true);
    expect(entries.every((e) => !e.url.includes("/admin"))).toBe(true);
  });
});
