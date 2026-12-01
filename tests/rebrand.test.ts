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
it("uses the editorial ink palette and drops violet and pine brands", () => {
  const retired = ["6c4bff", "5b3fe0", "1b6b48", "0f4a35", "006c35"];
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
      text = text.replace(logo![0], "");
    }
    expect(text, file).not.toMatch(/(?:green|emerald|teal|lime)-\d|--green\b/);
    for (const hex of retired) {
      expect(text.toLowerCase().includes(`#${hex}`), `${file}: #${hex}`).toBe(
        false,
      );
    }
  }
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toMatch(/--btn:\s*#8f3b2b/i);
  expect(css).toMatch(/--paper:\s*#f6f0e4/i);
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
