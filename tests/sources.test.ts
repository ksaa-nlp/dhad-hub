import { describe, expect, it } from "vitest";
import { SOURCE_GROUPS } from "@/lib/sources";

const all = SOURCE_GROUPS.flatMap((g) => g.items);

describe("sources section", () => {
  it("lists between 20 and 30 resources", () => {
    expect(all.length).toBeGreaterThanOrEqual(20);
    expect(all.length).toBeLessThanOrEqual(30);
  });

  it("keeps the four original entries", () => {
    const hrefs = all.map((s) => s.href);
    for (const h of [
      "https://siwar.ksaa.gov.sa/",
      "https://falak.ksaa.gov.sa/",
      "https://benchmarks.ksaa.gov.sa/b/balsam",
      "https://arbml.github.io/masader/",
    ])
      expect(hrefs).toContain(h);
  });

  it("uses unique https links and Arabic-only text", () => {
    expect(new Set(all.map((s) => s.href)).size).toBe(all.length);
    for (const s of all) {
      expect(s.href.startsWith("https://")).toBe(true);
      for (const text of [s.name, s.description])
        expect(text).not.toMatch(/[A-Za-z]/);
    }
    for (const g of SOURCE_GROUPS) expect(g.title).not.toMatch(/[A-Za-z]/);
  });
});
