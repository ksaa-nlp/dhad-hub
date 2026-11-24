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
  it("starts with the platform hero and includes Maqra", () => {
    expect(heroSlides[0]).toMatchObject({ id: "hub", kind: "hub" });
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
    expect(maqra?.previewWebp).toBe("/promos/maqra-preview.webp");
    expect(maqra?.previewAvif).toBe("/promos/maqra-preview.avif");
    expect(maqra?.previewAltAr).toContain("التعلّم المخصص والتعلم الآلي");
    expect(maqra?.previewAltEn).toContain("Personalized Learning");
    expect(maqra?.sourceNote).toContain("https://maqra.arai.center");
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
