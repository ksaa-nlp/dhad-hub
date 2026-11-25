import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.join(__dirname, "..");

describe("Arabic font stack", () => {
  it("does not put the Latin Arial fallback ahead of IBM Plex Sans Arabic", () => {
    const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
    const layout = readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");

    expect(css).not.toMatch(
      /--font-dhad-sans:\s*var\(--font-dhad-sans-latin\)\s*,\s*var\(--font-dhad-sans-arabic\)/,
    );
    expect(css).toMatch(
      /--font-dhad-sans:\s*"IBM Plex Sans"\s*,\s*var\(--font-dhad-sans-arabic\)/,
    );
    expect(layout).toMatch(/adjustFontFallback:\s*false/);
  });
});
