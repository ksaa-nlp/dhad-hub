/**
 * Fails when Latin letters appear in rendered /ar pages.
 * Usage: pnpm check:arabic [baseUrl]   (default http://localhost:3000)
 * Pages: every /ar URL in /sitemap.xml plus the static pages below.
 * Exceptions are documented in src/lib/latin-check.ts and docs/ARABIC_ONLY.md.
 */
import { chromium } from "playwright-core";
import { latinViolations } from "../src/lib/latin-check";

const base = (process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const extra = ["/ar", "/ar/contact", "/ar/privacy", "/ar/terms", "/ar/login", "/ar/register", "/ar/submit", "/ar/deployments", "/ar/not-a-page"];
const sitemap = await fetch(base + "/sitemap.xml").then((r) => r.text()).catch(() => "");
const paths = [
  ...new Set([
    ...extra,
    ...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((m) => new URL(m[1]).pathname)
      .filter((p) => p === "/ar" || p.startsWith("/ar/")),
  ]),
];
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "/home/box/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell",
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures: string[] = [];
for (const path of paths) {
  await page.goto(base + path, { waitUntil: "load", timeout: 60000 });
  const strings: string[] = await page.evaluate(() => {
    const out: string[] = [];
    const skip = "code,pre,kbd,samp,script,style,noscript,svg,[translate=no],[data-latin-ok]";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (el && !el.closest(skip) && n.nodeValue?.trim()) out.push(n.nodeValue.trim());
    }
    for (const el of document.querySelectorAll("[alt],[title],[aria-label],[placeholder]"))
      if (!el.closest(skip))
        for (const a of ["alt", "title", "aria-label", "placeholder"]) {
          const v = el.getAttribute(a);
          if (v) out.push(v);
        }
    out.push(document.title);
    for (const m of document.querySelectorAll('meta[name=description],meta[property="og:title"],meta[property="og:description"],meta[property="og:site_name"],meta[name="twitter:title"],meta[name="twitter:description"]'))
      out.push(m.getAttribute("content") ?? "");
    return out;
  });
  for (const s of new Set(strings)) {
    const bad = latinViolations(s);
    if (bad.length) failures.push(`${path}: ${bad.join(", ")} ← «${s.slice(0, 100)}»`);
  }
}
await browser.close();
if (failures.length) {
  console.error(`Latin text found on /ar pages (${failures.length}):\n` + failures.join("\n"));
  process.exit(1);
}
console.log(`Arabic-only check passed for ${paths.length} /ar pages.`);
