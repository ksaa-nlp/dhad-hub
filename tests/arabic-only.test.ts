import { describe, expect, it } from "vitest";
import { ar } from "../src/i18n/ar";
import { arabicTerms, categories } from "../src/i18n";
import { latinViolations } from "../src/lib/latin-check";

describe("Arabic-only /ar interface", () => {
  it("flags English words and allows documented technical exceptions", () => {
    expect(latinViolations("توثيق API")).toEqual(["API"]);
    expect(latinViolations("KHALIL")).toEqual(["KHALIL"]);
    expect(latinViolations("راجع https://ksaa.gov.sa/ar أو ksaa.gov.sa")).toEqual([]);
    expect(latinViolations("للتواصل: team@example.org")).toEqual([]);
    expect(latinViolations("الترخيص apache-2.0 أو MIT")).toEqual([]);
    expect(latinViolations("نموذج من Helsinki-NLP لمهمة الترجمة")).toEqual([]);
    expect(latinViolations("© مساهمو OpenStreetMap")).toEqual([]);
    expect(latinViolations("نموذج من Helsinki-NLPX")).toEqual(["Helsinki-NLPX"]);
    expect(latinViolations("UBC-NLP/MARBERT | خدمات لغة الضاد")).toEqual([]);
    expect(latinViolations("someone/model")).toEqual(["someone", "model"]);
  });
  it("keeps the Arabic dictionary free of Latin letters", () => {
    // text4 is the target locale code used to build the language-switch URL; it is never rendered.
    const nonRendered = new Set(["text4"]);
    for (const [key, value] of Object.entries(ar))
      if (!nonRendered.has(key)) expect(latinViolations(value), key).toEqual([]);
  });
  it("keeps Arabic category and term labels free of Latin letters", () => {
    for (const c of categories) expect(latinViolations(c[1]), c[0]).toEqual([]);
    for (const [k, v] of Object.entries(arabicTerms))
      expect(latinViolations(v), k).toEqual([]);
  });
});
