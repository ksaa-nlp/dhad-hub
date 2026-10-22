import { it, expect, vi } from "vitest";
const rows = vi.hoisted(() => ({ value: [] as any[] }));
vi.mock("@/db", () => ({
  db: {
    select: () => ({
      from: () => ({ where: () => ({ limit: async () => rows.value }) }),
    }),
  },
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
import { getAcademy } from "../src/lib/academy-query";
import { readFileSync } from "node:fs";
it("returns a known academy and rejects unknown slugs", async () => {
  rows.value = [{ slug: "cairo", nameEn: "Cairo" }];
  expect(await getAcademy("cairo")).toMatchObject({ slug: "cairo" });
  rows.value = [];
  await expect(getAcademy("missing")).rejects.toThrow("NEXT_NOT_FOUND");
});
it("includes academy routes in both sitemap languages", () => {
  const s = readFileSync("src/app/sitemap.ts", "utf8");
  expect(s).toContain("db.select().from(academies)");
  expect(s).toContain("/okaz/academies/${a.slug}");
  expect(s).toContain('["ar", "en"]');
});
