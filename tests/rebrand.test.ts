import { expect, it } from "vitest";
import config from "../next.config";
it("permanently redirects all legacy section trees", async () => {
  const rules = await config.redirects!();
  expect(rules).toHaveLength(5);
  for (const [i, old] of [
    "hub",
    "events",
    "skills",
    "articles",
    "jahiz",
  ].entries()) {
    expect(rules[i]).toEqual({
      source: `/:lang(ar|en)/${old}/:path*`,
      destination: `/:lang/${["khalil", "okaz", "duali", "muqaffa", "okaz"][i]}/:path*`,
      permanent: true,
    });
  }
});
import { readdirSync, readFileSync } from "node:fs";
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
  );
}
it("has no source branding in authored display text", () => {
  for (const file of [
    ...files("src/i18n"),
    ...files("src/components"),
    "src/db/articles.ts",
    "src/db/seed.ts",
  ]) {
    const text = readFileSync(file, "utf8")
      .replace(/https?:\/\/[^\s"'`<>)]*/g, "")
      .replace(/Seed completed:.*$/, "");
    expect(text, file).not.toMatch(/hugging\s*face/i);
  }
});
it("rejects green palette values and utility classes", () => {
  for (const file of [...files("src"), ...files("public")].filter((f) =>
    /\.(css|tsx|svg)$/.test(f),
  )) {
    const text = readFileSync(file, "utf8");
    expect(text, file).not.toMatch(/(?:green|emerald|teal|lime)-\d|--green/);
    for (const match of text.matchAll(/#([\da-f]{6})(?:[\da-f]{2})?\b/gi)) {
      // Required Google branding is the sole exception to the site palette.
      if (
        file === "src/components/oauth-buttons.tsx" &&
        ["#747775", "#EA4335", "#4285F4", "#FBBC05", "#34A853"].includes(
          match[0],
        )
      )
        continue;
      const [r, g, b] = [0, 2, 4].map((i) =>
        parseInt(match[1].slice(i, i + 2), 16),
      );
      expect(
        g > b && (g > r || (g >= r - 5 && b < r)),
        `${file}: ${match[0]}`,
      ).toBe(false);
    }
  }
});
it("uses letters instead of star ornaments", () => {
  for (const file of [...files("src/components"), ...files("public")].filter(
    (f) => /\.(tsx?|css|svg|md)$/.test(f),
  ))
    expect(readFileSync(file, "utf8"), file).not.toMatch(
      /[✦✧★☆✨۞]|\b(?:Sparkles|Star)\b/,
    );
});

it("rejects retired event branding throughout UI and i18n", () => {
  for (const file of [...files("src"), ...files("public")]) {
    expect(readFileSync(file, "utf8"), file).not.toMatch(/جاحظ|jahiz/i);
  }
});
