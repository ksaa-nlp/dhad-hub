import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { academySeed } from "../src/db/academies.seed";
import {
  academyMetadata,
  categoryOf,
  filterEntries,
  isSaudi,
  ksaFocusBounds,
  mapCategories,
  RIYADH,
  hasCoordinates,
  haversine,
  requestPosition,
  sortNear,
  type MapEntry,
} from "../src/lib/academies";
import { Attribution } from "../src/components/map-view";
import { readingMinutes, articleHeadings } from "../src/lib/reading";
describe("academy evidence integrity", () => {
  it("has unique sourced institutions, exact verified coordinates and no guessed points", () => {
    expect(academySeed).toHaveLength(22);
    expect(new Set(academySeed.map((a) => a.slug)).size).toBe(22);
    for (const a of academySeed) {
      expect(a.sourceUrls?.length).toBeGreaterThan(0);
      if (a.coordVerified) {
        expect(
          hasCoordinates({
            lat: a.lat ?? null,
            lng: a.lng ?? null,
            coordVerified: a.coordVerified,
          }),
        ).toBe(true);
        expect(a.coordSource).toMatch(/^https:\/\//);
      } else {
        expect(a.lat).toBeNull();
        expect(a.lng).toBeNull();
        expect(a.coordSource).toBeNull();
      }
    }
    expect(academySeed.find((a) => a.slug === "cairo")).toMatchObject({
      lat: 30.02721649,
      lng: 31.21740214,
    });
    expect(academySeed.find((a) => a.slug === "amman")).toMatchObject({
      lat: 31.950629846504803,
      lng: 35.855267498342684,
    });
  });
  it("places KSAA in Riyadh with a source on ksaa.gov.sa", () => {
    const ksaa = academySeed.find((a) => a.slug === "king-salman-global-academy")!;
    expect(ksaa.coordVerified).toBe(true);
    expect(ksaa.cityEn).toBe("Riyadh");
    expect(Math.abs(ksaa.lat! - RIYADH.lat)).toBeLessThan(0.2);
    expect(Math.abs(ksaa.lng! - RIYADH.lng)).toBeLessThan(0.2);
    expect(ksaa.sourceUrls).toContain("https://ksaa.gov.sa/ar/contact");
  });
  it("covers Saudi Arabia, the UAE and Qatar with verified entries", () => {
    for (const c of ["Saudi Arabia", "UAE", "Qatar"])
      expect(
        academySeed.filter((a) => a.countryEn === c && a.coordVerified).length,
      ).toBeGreaterThanOrEqual(3);
  });
  it("maps every seed type into a broader category", () => {
    for (const a of academySeed)
      expect(mapCategories.some((c) => c.types.includes(a.type!))).toBe(true);
    expect(categoryOf("university")).toBe("universities");
    expect(categoryOf("award")).toBe("awards");
  });
  it("centres the default view on Riyadh while covering every verified point", () => {
    const entries = academySeed.map((a) => ({
      lat: a.lat ?? null,
      lng: a.lng ?? null,
      verified: !!a.coordVerified,
      saudi: isSaudi(a.countryEn),
    }));
    const b = ksaFocusBounds(entries)!;
    expect((b[0][0] + b[1][0]) / 2).toBeCloseTo(RIYADH.lat, 5);
    expect((b[0][1] + b[1][1]) / 2).toBeCloseTo(RIYADH.lng, 5);
    for (const e of entries.filter((e) => e.verified && e.lat !== null)) {
      expect(e.lat!).toBeGreaterThanOrEqual(b[0][0]);
      expect(e.lat!).toBeLessThanOrEqual(b[1][0]);
      expect(e.lng!).toBeGreaterThanOrEqual(b[0][1]);
      expect(e.lng!).toBeLessThanOrEqual(b[1][1]);
    }
  });
  it("filters by category and Saudi flag", () => {
    const rows = [
      { id: "1", title: "", city: "", type: "union", lat: 1, lng: 1, verified: true, href: "", description: "" },
      { id: "2", title: "", city: "", type: "award", lat: 1, lng: 1, verified: true, href: "", description: "", saudi: true },
    ];
    expect(filterEntries(rows, { category: "academies" }).map((r) => r.id)).toEqual(["1"]);
    expect(filterEntries(rows, { saudi: true }).map((r) => r.id)).toEqual(["2"]);
  });
  it("produces localized metadata", () => {
    const cairo = academySeed.find((a) => a.slug === "cairo")!;
    expect(academyMetadata(cairo, "ar").title).toContain("بالقاهرة");
    expect(academyMetadata(cairo, "en").title).toContain("Cairo");
  });
});
const rows: MapEntry[] = [
  {
    id: "a",
    title: "A",
    city: "Cairo",
    type: "language_academy",
    lat: 30,
    lng: 31,
    verified: true,
    href: "/a",
    description: "",
  },
  {
    id: "b",
    title: "B",
    city: "Riyadh",
    type: "conference",
    date: "2026-11-10T12:00:00Z",
    lat: 25,
    lng: 46,
    verified: true,
    href: "/b",
    description: "",
  },
  {
    id: "c",
    title: "C",
    city: "Cairo",
    type: "union",
    lat: null,
    lng: null,
    verified: false,
    href: "/c",
    description: "",
  },
];
it("computes distances and sorts copies with unknown locations last", () => {
  expect(haversine({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(
    111.195,
    2,
  );
  expect(haversine({ lat: 30, lng: 31 }, { lat: 30, lng: 31 })).toBe(0);
  expect(sortNear(rows, { lat: 25, lng: 46 }).map((r) => r.id)).toEqual([
    "b",
    "a",
    "c",
  ]);
  expect(rows[0].id).toBe("a");
});
it("combines filters and keeps institutions when event date filters apply", () => {
  expect(filterEntries(rows, { city: "Cairo" })).toHaveLength(2);
  expect(
    filterEntries(rows, { type: "conference", from: "2026-11-11" }),
  ).toHaveLength(0);
  expect(filterEntries(rows, { from: "2027-01-01" }).map((r) => r.id)).toEqual([
    "a",
    "c",
  ]);
  expect(
    filterEntries(rows, { to: "2026-11-10", city: "Riyadh" }),
  ).toHaveLength(1);
});
it("handles denial, timeout, unsupported and success locally", async () => {
  await expect(requestPosition(undefined)).rejects.toThrow("unsupported");
  for (const code of [1, 2, 3]) {
    const geo = {
      getCurrentPosition: vi.fn((_ok: unknown, fail: any) => fail({ code })),
    };
    await expect(requestPosition(geo as any)).rejects.toThrow("unavailable");
    expect(geo.getCurrentPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      expect.objectContaining({ timeout: 10000 }),
    );
  }
  await expect(
    requestPosition({
      getCurrentPosition: (ok: any) =>
        ok({ coords: { latitude: 30, longitude: 31 } }),
    } as any),
  ).resolves.toEqual({ lat: 30, lng: 31 });
});
it("renders visible linked OSM attribution", () => {
  const html = renderToStaticMarkup(<Attribution />);
  expect(html).toContain("©");
  expect(html).toContain("OpenStreetMap contributors");
  expect(html).toContain("https://www.openstreetmap.org/copyright");
});
it("computes reading time and stable unique heading anchors", () => {
  expect(readingMinutes("word ".repeat(401))).toBe(3);
  expect(
    articleHeadings("## مقدمة\n### مثال\n## مقدمة").map((h) => h.id),
  ).toEqual(["مقدمة-0", "مثال-1", "مقدمة-2"]);
});
