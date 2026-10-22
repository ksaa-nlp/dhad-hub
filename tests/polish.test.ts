import { describe, expect, it } from "vitest";
import { categories } from "../src/i18n";
import { artworkCategories, modelIdentity } from "../src/lib/artwork";
import { verifiedBounds } from "../src/lib/academies";
describe("category artwork", () => {
  it.each(categories)(
    "maps %s to an Arabic letter, icon and composition",
    (key) => {
      expect(artworkCategories[key].letter).toMatch(/[ء-ي]/);
      expect(artworkCategories[key].icon).toBeTruthy();
      expect(artworkCategories[key].motif).toBeTruthy();
      expect(artworkCategories[key].palette).toBeLessThan(4);
    },
  );
  it("extracts model families and preserves variants", () => {
    expect(modelIdentity("aubmindlab/bert-base-arabertv02")).toEqual({
      family: "AraBERT",
      display: "AraBERT · bert base v02",
    });
    expect(modelIdentity("inceptionai/Jais-13b-chat")).toEqual({
      family: "Jais",
      display: "Jais · 13b chat",
    });
  });
});
describe("verified map bounds", () => {
  it("fits only valid verified markers, independent of order", () => {
    const points = [
      { lat: 30, lng: 31, verified: true },
      { lat: 36, lng: 10, verified: true },
      { lat: 50, lng: -10, verified: false },
      { lat: null, lng: null, verified: true },
      { lat: 100, lng: 200, verified: true },
    ];
    expect(verifiedBounds(points)).toEqual([
      [30, 10],
      [36, 31],
    ]);
    expect(verifiedBounds(points.reverse())).toEqual([
      [30, 10],
      [36, 31],
    ]);
  });
  it("handles empty and single-marker maps", () => {
    expect(verifiedBounds([])).toBeNull();
    expect(verifiedBounds([{ lat: 30, lng: 31, verified: true }])).toEqual([
      [30, 31],
      [30, 31],
    ]);
  });
});
