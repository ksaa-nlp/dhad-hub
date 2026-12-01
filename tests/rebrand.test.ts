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
it("uses the ink and gold palette and keeps green for status only", () => {
  const allowedGreen = new Set(["0f7a4d"]);
  for (const file of [...files("src"), ...files("public")].filter((f) =>
    /\.(css|tsx|svg)$/.test(f),
  )) {
    let text = readFileSync(file, "utf8");
    if (file.startsWith("public/promos/")) continue;
    if (file === "src/components/oauth-buttons.tsx") {
      const logo = /<svg[^>]*viewBox="0 0 48 48"[^>]*>[\s\S]*?<\/svg>/.exec(
        text,
      );
      expect(logo, "Google logo SVG").not.toBeNull();
      expect(
        [...logo![0].matchAll(/#[\da-f]{6}\b/gi)].map((m) => m[0]).sort(),
      ).toEqual(["#34A853", "#4285F4", "#EA4335", "#FBBC05"]);
      text = text.replace(logo![0], "");
    }
    expect(text, file).not.toMatch(/(?:green|emerald|teal|lime)-\d|--green\b/);
    for (const match of text.matchAll(/#([\da-f]{6})(?:[\da-f]{2})?\b/gi)) {
      const hex = match[1].toLowerCase();
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const greenish = g > b && (g > r || (g >= r - 5 && b < r));
      expect(!greenish || allowedGreen.has(hex), `${file}: ${match[0]}`).toBe(
        true,
      );
    }
  }
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toMatch(/--primary:\s*#5b3fe0/i);
  expect(css).toMatch(/--night:\s*#0e0c28/i);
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
