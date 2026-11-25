import { describe, expect, it } from "vitest";
import { safeReturnPath } from "@/lib/return-path";

describe("safeReturnPath", () => {
  it("returns a same-language settings fallback when next is missing or unsafe", () => {
    expect(safeReturnPath(undefined, "ar")).toBe("/ar/settings");
    expect(safeReturnPath("https://evil.example/phish", "en")).toBe(
      "/en/settings",
    );
    expect(safeReturnPath("//evil.example", "ar")).toBe("/ar/settings");
    expect(safeReturnPath("/login", "ar")).toBe("/ar/settings");
  });

  it("allows internal Arabic or English paths", () => {
    expect(safeReturnPath("/ar/duali/summarize", "en")).toBe(
      "/ar/duali/summarize",
    );
    expect(safeReturnPath("/en/khalil?x=1", "ar")).toBe("/en/khalil");
  });
});
