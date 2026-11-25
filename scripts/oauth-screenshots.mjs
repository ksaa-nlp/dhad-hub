import { chromium } from "playwright-core";
const phase = process.argv[2] || "after";
const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox"],
});
try {
  for (const [size, viewport] of Object.entries({
    desktop: { width: 1440, height: 900 },
    mobile: { width: 390, height: 844 },
  })) {
    const page = await browser.newPage({ viewport });
    for (const lang of ["ar", "en"])
      for (const route of [
        "login",
        "register",
        ...(phase === "after" && lang === "ar" ? ["link"] : []),
      ]) {
        const response = await page.goto(
          `http://localhost:3210/${lang}/${route === "link" ? "login/link" : route}`,
          { waitUntil: "networkidle" },
        );
        if (!response.ok()) throw new Error(`${route}: ${response.status()}`);
        await page.screenshot({
          path: `docs/screenshots/oauth-2026-10-23/${phase}-${route}-${lang}-${size}.png`,
        });
      }
    await page.close();
  }
} finally {
  await browser.close();
}
