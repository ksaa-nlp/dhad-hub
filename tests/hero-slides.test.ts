import { describe, it, expect } from "vitest";
import {
  heroSlides,
  promoSlides,
  HERO_SWIPE_THRESHOLD_PX,
} from "../src/lib/hero-slides";
import {
  indexFromKey,
  nextIndex,
  prevIndex,
  swipeStep,
  wrapIndex,
} from "../src/lib/hero-slider";

describe("hero slide data", () => {
  it("starts with the platform hero and features Nashr then Maqra", () => {
    expect(heroSlides[0]).toMatchObject({ id: "hub", kind: "hub" });
    expect(heroSlides[1]).toMatchObject({ id: "nashr", kind: "promo" });
    expect(heroSlides[2]).toMatchObject({ id: "maqra", kind: "promo" });
    const nashr = promoSlides.find((slide) => slide.id === "nashr");
    expect(nashr).toBeDefined();
    expect(nashr?.href).toBe("https://fly.experto.sa");
    expect(nashr?.titleAr).toBe("انشر أي شيء");
    expect(nashr?.titleEmAr).toBe("في ثوانٍ");
    expect(nashr?.bodyAr).toContain("من GitHub إلى حاوية ثم رابط حي مع HTTPS");
    expect(nashr?.ctaAr).toBe("ابدأ مجاناً");
    expect(nashr?.highlightsAr).toEqual([
      "أوروبا متاحة · السعودية قريباً",
      "ثلاث خطوات واضحة",
      "حتى ٥ مشاريع",
    ]);
    expect(nashr?.creditAr).toContain("أوروبا متاحة");
    expect(nashr?.markSrc).toBe("/promos/nashr-mark.svg");
    expect(nashr?.previewWebp).toBe("/promos/nashr-card.webp");
    expect(nashr?.previewPng).toBe("/promos/nashr-card.png");
    expect(nashr?.previewAvif).toBeUndefined();
    expect(nashr?.previewWidth).toBe(2154);
    expect(nashr?.previewHeight).toBe(1194);
    expect(nashr?.previewAltAr).toContain("nashr · deploy");
    expect(nashr?.previewAltEn).toContain("nashr · deploy");
    expect(nashr?.sourceNote).toContain("https://fly.experto.sa");
    expect(nashr?.sourceNote).toContain("deviceScaleFactor-3");
    const maqra = promoSlides.find((slide) => slide.id === "maqra");
    expect(maqra).toBeDefined();
    expect(maqra?.href).toBe("https://maqra.arai.center");
    expect(maqra?.titleAr).toContain("اقرأ أي نص عربي");
    expect(maqra?.titleEmAr).toBe("بيُسر.");
    expect(maqra?.bodyAr).toContain("دون تغيير كلمةٍ واحدةٍ من النص الأصلي");
    expect(maqra?.highlightsAr).toEqual([
      "3 أنماطٍ لعرض النص",
      "كلام الكاتب كما هو",
      "دقائق معدودة لتجهيز الصفحة",
    ]);
    expect(maqra?.creditAr).toContain("مجمع الملك سلمان العالمي للغة العربية");
    expect(maqra?.markSrc).toBe("/promos/maqra-mark.svg");
    expect(maqra?.previewWebp).toBe("/promos/maqra-card.webp");
    expect(maqra?.previewPng).toBe("/promos/maqra-card.png");
    expect(maqra?.previewAvif).toBeUndefined();
    expect(maqra?.previewWidth).toBe(1915);
    expect(maqra?.previewHeight).toBe(1533);
    expect(maqra?.previewAltAr).toContain("لماذا نقرأ ببطء؟");
    expect(maqra?.previewAltEn).toContain("Why do we read slowly?");
    expect(maqra?.sourceNote).toContain("https://maqra.arai.center");
    expect(maqra?.sourceNote).toContain("deviceScaleFactor-3");
  });

  it("ships a high-resolution Maqra card that will not be upscaled at DPR 2", () => {
    const fs = require("node:fs") as typeof import("node:fs");
    const path = require("node:path") as typeof import("node:path");
    const pngPath = path.join(process.cwd(), "public/promos/maqra-card.png");
    const webpPath = path.join(process.cwd(), "public/promos/maqra-card.webp");
    expect(fs.existsSync(pngPath)).toBe(true);
    expect(fs.existsSync(webpPath)).toBe(true);
    expect(fs.statSync(pngPath).size).toBeGreaterThan(200_000);
    expect(fs.statSync(webpPath).size).toBeGreaterThan(100_000);
    const header = fs.readFileSync(pngPath).subarray(16, 24);
    const width = header.readUInt32BE(0);
    const height = header.readUInt32BE(4);
    expect(width).toBe(1915);
    expect(height).toBe(1533);
  });

  it("ships a high-resolution Nashr card that will not be upscaled at DPR 2", () => {
    const fs = require("node:fs") as typeof import("node:fs");
    const path = require("node:path") as typeof import("node:path");
    const pngPath = path.join(process.cwd(), "public/promos/nashr-card.png");
    const webpPath = path.join(process.cwd(), "public/promos/nashr-card.webp");
    expect(fs.existsSync(pngPath)).toBe(true);
    expect(fs.existsSync(webpPath)).toBe(true);
    expect(fs.statSync(pngPath).size).toBeGreaterThan(50_000);
    expect(fs.statSync(webpPath).size).toBeGreaterThan(20_000);
    const header = fs.readFileSync(pngPath).subarray(16, 24);
    const width = header.readUInt32BE(0);
    const height = header.readUInt32BE(4);
    expect(width).toBe(2154);
    expect(height).toBe(1194);
  });

  it("gives every promo bilingual copy, a link and a source note", () => {
    expect(promoSlides.length).toBeGreaterThan(0);
    for (const slide of promoSlides) {
      expect(slide.href).toMatch(/^https:\/\//);
      expect(slide.eyebrowAr.length).toBeGreaterThan(0);
      expect(slide.eyebrowEn.length).toBeGreaterThan(0);
      expect(slide.titleAr.length).toBeGreaterThan(0);
      expect(slide.titleEn.length).toBeGreaterThan(0);
      expect(slide.bodyAr.length).toBeGreaterThan(0);
      expect(slide.bodyEn.length).toBeGreaterThan(0);
      expect(slide.ctaAr.length).toBeGreaterThan(0);
      expect(slide.ctaEn.length).toBeGreaterThan(0);
      expect(slide.highlightsAr).toHaveLength(slide.highlightsEn.length);
      expect(slide.sourceNote.length).toBeGreaterThan(0);
    }
  });
});

describe("slider motion helpers", () => {
  it("wraps forward and backward", () => {
    expect(nextIndex(0, 2)).toBe(1);
    expect(nextIndex(1, 2)).toBe(0);
    expect(prevIndex(0, 2)).toBe(1);
    expect(prevIndex(1, 2)).toBe(0);
    expect(wrapIndex(-1, 3)).toBe(2);
  });

  it("maps arrow keys to reading direction", () => {
    expect(indexFromKey("ArrowLeft", 1, 3, false)).toBe(0);
    expect(indexFromKey("ArrowRight", 1, 3, false)).toBe(2);
    expect(indexFromKey("ArrowLeft", 1, 3, true)).toBe(2);
    expect(indexFromKey("ArrowRight", 1, 3, true)).toBe(0);
    expect(indexFromKey("Home", 1, 3, true)).toBe(0);
    expect(indexFromKey("End", 0, 3, false)).toBe(2);
  });

  it("advances with a rightward swipe in RTL and a leftward swipe in LTR", () => {
    const t = HERO_SWIPE_THRESHOLD_PX;
    expect(swipeStep(t + 1, true, t)).toBe(1);
    expect(swipeStep(-(t + 1), true, t)).toBe(-1);
    expect(swipeStep(-(t + 1), false, t)).toBe(1);
    expect(swipeStep(t + 1, false, t)).toBe(-1);
    expect(swipeStep(t - 1, true, t)).toBe(0);
  });
});
