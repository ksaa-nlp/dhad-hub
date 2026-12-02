import { describe, expect, it } from "vitest";
import {
  languagesFrom,
  libraryFrom,
  modelBlurb,
  usageSamples,
  visibleTags,
} from "../src/lib/model-card";

describe("model card copy", () => {
  it("keeps a curated description and drops the boilerplate", () => {
    expect(
      modelBlurb({
        lang: "ar",
        description: "نموذج تصنيف مدرَّب على تغريدات خليجية.",
        author: "CAMeL",
        task: "text-classification",
      }),
    ).toBe("نموذج تصنيف مدرَّب على تغريدات خليجية.");
    expect(
      modelBlurb({
        lang: "en",
        description:
          "A model by CAMeL for text classification. See the model card for supported languages, limitations and license.",
        author: "CAMeL",
        task: "text-classification",
        languages: ["Arabic"],
      }),
    ).toBe("text classification model by CAMeL for Arabic.");
    expect(
      modelBlurb({
        lang: "ar",
        description:
          "نموذج من CAMeL لمهمة تصنيف النصوص. راجع بطاقة النموذج للغات المدعومة والقيود والترخيص.",
        author: "CAMeL",
        task: "text-classification",
        languages: ["العربية"],
      }),
    ).toBe("نموذج تصنيف النصوص من CAMeL للغات العربية.");
  });

  it("hides weight and library tags and keeps three useful ones", () => {
    expect(
      visibleTags(
        [
          "pytorch",
          "safetensors",
          "transformers",
          "license:apache-2.0",
          "region:us",
          "deploy:azure",
          "dataset:foo",
          "ar",
          "sentiment",
          "msa",
          "ner",
        ],
        ["apache-2.0"],
        3,
      ),
    ).toEqual(["ar", "sentiment", "msa"]);
    expect(libraryFrom(["pytorch", "transformers", "ar"])).toBe("transformers");
    expect(
      languagesFrom(["language:ar", "en", "pytorch"], ["Gulf"], "en"),
    ).toEqual(["Gulf", "Arabic", "English"]);
  });

  it("builds a pipeline snippet only from recorded fields", () => {
    expect(
      usageSamples("org/model", "fill-mask", "transformers")?.Python,
    ).toContain('pipeline("fill-mask", model="org/model")');
    expect(usageSamples("org/model", null, "gguf")).toBeNull();
    expect(usageSamples("just-a-name", "fill-mask", "transformers")).toBeNull();
  });
});
