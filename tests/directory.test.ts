import { describe, expect, it } from "vitest";
import { directorySeed, hfDirectory } from "../src/db/directory.seed";
import { categories } from "../src/i18n";
import { slugify } from "../src/lib/utils";
import { displayOwner, CURATOR_ACCOUNT } from "../src/lib/attribution";

describe("curated directory", () => {
  const keys = new Set(categories.map((c) => c[0]));
  it("uses known categories, https URLs and unique slugs", () => {
    const slugs = directorySeed.map((e) => slugify(e.name));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const e of directorySeed) {
      expect(keys.has(e.category), e.name).toBe(true);
      expect(e.url, e.name).toMatch(/^https:\/\//);
      expect(e.description.length, e.name).toBeGreaterThan(10);
      expect(e.descriptionEn.length, e.name).toBeGreaterThan(10);
    }
    for (const c of Object.values(hfDirectory)) expect(keys.has(c)).toBe(true);
  });
  it("gives every home category at least five entries", () => {
    const count: Record<string, number> = {};
    for (const e of directorySeed)
      count[e.category] = (count[e.category] || 0) + 1;
    for (const c of Object.values(hfDirectory)) count[c] = (count[c] || 0) + 1;
    for (const k of keys) expect(count[k] || 0, k).toBeGreaterThanOrEqual(5);
  });
  it("shows the stated maker as the owner", () => {
    const e = directorySeed.find((x) => x.maker)!;
    expect(displayOwner({ id: "tool:" + e.name, owner: CURATOR_ACCOUNT })).toBe(
      e.maker,
    );
  });
});
