import type { Page } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { db } from "../src/db";
import { items } from "../src/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { publicContent } from "../src/lib/content";
export const shotsFolder =
  "/workspace/project-ops/shots-2026-10-22/dhad-hub/after";
export async function captureScreenshots(page: Page, deploymentUrl: string) {
  await mkdir(shotsFolder, { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const [item] = await db
    .select()
    .from(items)
    .where(eq(items.id, "tool:CAMeL Tools"))
    .limit(1);
  const [model] = await db
    .select()
    .from(items)
    .where(and(eq(items.kind, "model"), eq(items.status, "published")))
    .orderBy(asc(items.id))
    .limit(1);
  if (!item || !model)
    throw new Error("Missing real seeded screenshot subjects");
  const paths: string[] = [];
  for (const lang of ["ar", "en"]) {
    const [article] = await publicContent("article", {
      language: lang,
      id: lang === "ar" ? "article:0" : "translation:0",
      limit: 1,
    });
    if (!article) throw new Error("Missing seeded article translation");
    const routes = {
      home: "",
      hub: "/khalil",
      item: `/khalil/${encodeURIComponent(item.owner)}/${encodeURIComponent(item.slug)}`,
      model: `/khalil/${encodeURIComponent(model.owner)}/${encodeURIComponent(model.slug)}`,
      submit: "/submit?tab=hosted",
      deploy: new URL(deploymentUrl).pathname.replace(/^\/(ar|en)/, ""),
      events: "/okaz",
      academy: "/okaz/academies/cairo",
      skills: "/duali",
      article: `/muqaffa/${encodeURIComponent(String(article.data.slug))}`,
    };
    for (const [viewport, size] of Object.entries({
      desktop: { width: 1440, height: 900 },
      mobile: { width: 390, height: 844 },
    })) {
      await page.setViewportSize(size);
      for (const [name, route] of Object.entries(routes)) {
        const response = await page.goto(
          `http://localhost:3210/${lang}${route}`,
          { waitUntil: "networkidle" },
        );
        if (response?.status() !== 200)
          throw new Error(`Screenshot ${name}/${lang}: ${response?.status()}`);
        await page.mouse.move(0, 0);
        await page.evaluate(() => document.fonts.ready);
        if (["events", "academy", "home"].includes(name)) {
          await page
            .locator(".leaflet-tile-loaded")
            .first()
            .waitFor({ timeout: 30000 });
          await page.waitForFunction(
            () =>
              Array.from(
                document.querySelectorAll<HTMLImageElement>(".leaflet-tile"),
              ).every((i) => i.complete && i.naturalWidth > 0),
            {},
            { timeout: 30000 },
          );
          await page.locator(".osm-attribution").first().waitFor();
          await page.waitForFunction(
            () => {
              const map = document.querySelector(".leaflet-map");
              if (!map) return false;
              const bounds = map.getBoundingClientRect();
              const markers = Array.from(
                map.querySelectorAll(".ornament-marker"),
              );
              return (
                markers.length > 0 &&
                markers.every((marker) => {
                  const pin = marker.getBoundingClientRect();
                  return (
                    pin.left >= bounds.left &&
                    pin.right <= bounds.right &&
                    pin.top >= bounds.top &&
                    pin.bottom <= bounds.bottom
                  );
                })
              );
            },
            {},
            { timeout: 15000 },
          );
        }
        const html = (await page.content()).replace(
          /https?:\/\/[^\s"<>]*/g,
          "",
        );
        if (/hugging\s*face|\u062c\u0627\u062d\u0638|ja[h]iz/i.test(html))
          throw new Error(`Source branding in rendered HTML: ${name}/${lang}`);
        if (!(await page.locator("a.login").textContent())?.includes("demo"))
          throw new Error("Screenshot session must be demo");
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
          )
        )
          throw new Error(`Overflow: ${name}/${lang}/${viewport}`);
        const file = `${shotsFolder}/${name}-${lang}-${viewport}.png`;
        // Warm offscreen paint before Chromium's full-page capture (especially
        // mixed RTL/LTR code blocks), then return to the top for a stable frame.
        await page.evaluate(async () => {
          for (
            let y = 0;
            y < document.documentElement.scrollHeight;
            y += window.innerHeight
          ) {
            window.scrollTo(0, y);
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            );
          }
          window.scrollTo(0, 0);
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          );
        });
        await page
          .locator("img")
          .evaluateAll((images) =>
            images.forEach(
              (img) => ((img as HTMLImageElement).loading = "eager"),
            ),
          );
        await page.waitForFunction(
          () =>
            Array.from(
              document.querySelectorAll<HTMLImageElement>(
                'img[src^="/illustrations/"]',
              ),
            ).every((img) => img.complete && img.naturalWidth > 0),
          {},
          { timeout: 15000 },
        );
        console.log(`Capture ${name}/${lang}/${viewport}`);
        await page.screenshot({
          timeout: 60000,
          path: file,
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });
        paths.push(file);
      }
    }
  }
  await writeFile(
    `${shotsFolder}/manifest.json`,
    JSON.stringify(paths, null, 2) + "\n",
  );
  console.log(
    `Screenshots: ${paths.length}/40; no overflow at desktop/mobile.`,
  );
}
