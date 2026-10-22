import { lookup } from "node:dns/promises";
import { isPublicAddress } from "../src/lib/network";
import { captureScreenshots } from "./screenshots";
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { db, sql } from "../src/db";
import {
  users,
  items,
  events,
  deployments,
  organizations,
  inviteCodes,
  articles,
  reports,
  apiKeys,
  likes,
} from "../src/db/schema";
import { contentList } from "../src/lib/content";
import { eq } from "drizzle-orm";
const id = "smoke-" + randomUUID().slice(0, 8),
  email = id + "@example.invalid",
  password = randomUUID() + "Aa1!";
const browser = await chromium.launch({
  executablePath:
    "/home/box/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell",
  headless: true,
  args: ["--no-sandbox"],
});
let checks = 0;
const errors: string[] = [];
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
page.setDefaultTimeout(15000);
page.on("pageerror", (e) => errors.push(e.message));
try {
  for (const lang of ["ar", "en"])
    for (const [old, next] of [
      ["hub", "khalil"],
      ["events", "okaz"],
      ["jahiz", "okaz"],
      ["skills", "duali"],
      ["articles", "muqaffa"],
    ])
      for (const suffix of ["", "/probe"]) {
        const response = await page.request.get(
          `http://localhost:3210/${lang}/${old}${suffix}?x=1`,
          { maxRedirects: 0 },
        );
        if (
          response.status() !== 308 ||
          !response
            .headers()
            .location?.includes(`/${lang}/${next}${suffix}?x=1`)
        )
          throw new Error(`Legacy redirect failed: ${old}`);
        checks++;
      }
  for (const route of [
    "/ar",
    "/en",
    "/ar/khalil",
    "/ar/okaz",
    "/ar/duali",
    "/ar/muqaffa",
    "/ar/muqaffa/مدخل-إلى-معالجة-اللغة-العربية",
    "/en/docs/api",
    "/ar/privacy",
    "/ar/org/missing",
    "/en/duali/translate",
    "/en/duali/missing",
    "/ar/khalil/missing",
    "/ar/docs/missing",
    "/ar/admin/missing",
  ]) {
    const r = await page.goto("http://localhost:3210" + route, {
      waitUntil: "networkidle",
    });
    if (r?.status() !== (route.endsWith("/missing") ? 404 : 200))
      throw new Error(`Route status ${route}: ${r?.status()}`);
    if (/\u062c\u0627\u062d\u0638|ja[h]iz/i.test(await page.content()))
      throw new Error(`Retired event branding in rendered HTML: ${route}`);
    checks++;
  }
  await page.goto("http://localhost:3210/en/khalil", {
    waitUntil: "networkidle",
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const preview = page.locator(".hover-preview").first();
  await preview
    .locator("summary")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await preview.locator("summary").focus();
  await preview.locator("summary").press("Enter");
  await preview.locator(".button").waitFor({ state: "visible" });
  await preview.locator("summary").focus();
  await preview.locator("summary").press("Enter");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page
    .locator(".item-media")
    .first()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.locator(".item-media").first().hover();
  await preview.locator(".button").waitFor({ state: "visible" });
  await page.locator('.filter-chips a[href="?kind=model"]').click();
  await page.waitForURL("**/khalil?kind=model");
  await page.locator(".art-wordmark").first().waitFor();
  if (!(await page.locator(".repo-id").first().textContent())?.includes("/"))
    throw new Error("Model repository identity missing");
  checks += 4;
  await page.goto("http://localhost:3210/en/okaz");
  await page.locator(".leaflet-tile-loaded").first().waitFor();
  await page
    .getByRole("heading", {
      name: "Academy of the Arabic Language in Cairo",
      exact: true,
    })
    .waitFor();
  await page.locator(".osm-attribution").waitFor();
  await page.getByLabel("City", { exact: true }).selectOption("Cairo");
  if ((await page.locator(".place-row").count()) !== 2)
    throw new Error("Academy city filter failed");
  await page.getByLabel("City", { exact: true }).selectOption("");
  await page.context().clearPermissions();
  await page.getByRole("button", { name: "Near me" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Location unavailable" })
    .waitFor({ timeout: 15000 });
  checks += 5;
  const missingAcademy = await page.request.get(
    "http://localhost:3210/en/okaz/academies/missing",
  );
  if (missingAcademy.status() !== 404)
    throw new Error("Missing academy should return 404");
  await page.goto("http://localhost:3210/en/okaz/academies/cairo");
  if (!(await page.title()).includes("Cairo"))
    throw new Error("Academy metadata missing");
  checks += 2;
  for (const route of ["/api/health", "/sitemap.xml", "/ar/muqaffa/rss.xml"]) {
    const r = await page.request.get("http://localhost:3210" + route);
    if (r.status() !== 200) throw new Error("Public endpoint failed: " + route);
    if (
      route === "/sitemap.xml" &&
      !(await r.text()).includes("/en/okaz/academies/cairo")
    )
      throw new Error("Sitemap academy missing");
    checks++;
  }
  await page.goto(
    "http://localhost:3210/ar/muqaffa/مدخل-إلى-معالجة-اللغة-العربية",
    { waitUntil: "networkidle" },
  );
  await page.locator("a.language").click();
  await page.waitForURL("**/en/muqaffa/**");
  if ((await page.request.get(page.url())).status() !== 200)
    throw new Error("Article language switch is broken");
  checks++;
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/ar",
    "/en",
    "/ar/khalil",
    "/ar/duali",
    "/ar/okaz?view=calendar",
  ]) {
    await page.goto("http://localhost:3210" + route, {
      waitUntil: "networkidle",
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    if (overflow) throw new Error(`Horizontal overflow: ${route}`);
    checks++;
  }
  await page.goto("http://localhost:3210/ar", { waitUntil: "networkidle" });
  await db.insert(users).values({
    id,
    email,
    username: id,
    password: await hash(password, 12),
    role: "admin",
  });
  await page.goto("http://localhost:3210/en/login");
  await page.locator("input[name=email]").fill(email);
  await page.locator("input[name=password]").fill(password);
  await page.locator("form button").click();
  await page.waitForURL("**/en/settings");
  checks++;
  await page.locator("input[name=name]").fill("Smoke key");
  await page
    .locator("form")
    .filter({ has: page.locator("input[name=name]") })
    .locator("button")
    .click();
  await page.waitForFunction(() =>
    document.body.textContent?.includes("dhad_"),
  );
  const key = await page.locator("code").innerText();
  if (!key.startsWith("dhad_")) throw new Error("Key creation failed");
  if (page.url().includes(key)) throw new Error("Secret leaked into URL");
  checks++;
  const api = await page.request.post(
    "http://localhost:3210/api/v1/skills/summarize",
    {
      headers: { Authorization: "Bearer " + key },
      data: { text: "تجربة عربية" },
    },
  );
  if (api.status() !== 503)
    throw new Error("Expected unconfigured skills 503, got " + api.status());
  checks++;
  await page.goto("http://localhost:3210/ar/admin/invites");
  await page.locator("input[name=label]").fill("Smoke invite");
  await page
    .locator("form")
    .filter({ has: page.locator("input[name=label]") })
    .locator("button")
    .click();
  await page.waitForSelector("code");
  const invite = await page.locator("code").innerText();
  checks++;
  await page.goto("http://localhost:3210/ar/submit?tab=hosted");
  await page.locator("input[name=title]").fill("Smoke hosted demo");
  await page
    .locator("textarea[name=description]")
    .fill("تجربة فحص محلية للواجهة");
  await page.locator("input[name=invite]").fill(invite);
  await page
    .locator("input[name=repo]")
    .fill("https://github.com/example/demo");
  await page.locator("input[name=license]").fill("MIT");
  await page
    .locator("form")
    .filter({ has: page.locator("input[name=invite]") })
    .locator("button[type=submit],button:not([type])")
    .click();
  await page.waitForURL("**/ar/deployments/**");
  await page
    .getByRole("heading", { name: "بانتظار نشر يدوي", exact: true })
    .waitFor();
  checks++;
  const pendingDeploymentUrl = page.url();
  if (process.argv.includes("--screenshots")) {
    // A separate seeded, neutral account owns the screenshot deployment.
    // Request it through the same one-use invitation UI as every hosted item.
    await page.goto("http://localhost:3210/ar/admin/invites");
    await page.locator("input[name=label]").fill("Demo screenshot invitation");
    await page
      .locator("form")
      .filter({ has: page.locator("input[name=label]") })
      .locator("button")
      .click();
    await page.waitForSelector("code");
    const demoInvite = await page.locator("code").innerText();
    await sql`delete from items where owner='demo' and metadata->>'screenshotDemo'='true'`;
    await db
      .update(users)
      .set({ password: await hash(password, 12) })
      .where(eq(users.username, "demo"));
    const demoPage = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    await demoPage.goto("http://localhost:3210/en/login");
    await demoPage.locator("input[name=email]").fill("demo@example.invalid");
    await demoPage.locator("input[name=password]").fill(password);
    await demoPage.locator("form button").click();
    await demoPage.waitForURL("**/en/settings");
    await demoPage.goto("http://localhost:3210/ar/submit?tab=hosted");
    await demoPage.locator("input[name=title]").fill("مشكال");
    await demoPage
      .locator("textarea[name=description]")
      .fill(
        "طلب استضافة تجريبي لأداة مشكال المفتوحة لتشكيل النص العربي. بانتظار مراجعة متطلبات التشغيل والنشر اليدوي.",
      );
    await demoPage.locator("input[name=invite]").fill(demoInvite);
    await demoPage
      .locator("input[name=repo]")
      .fill("https://github.com/linuxscout/mishkal");
    await demoPage.locator("input[name=branch]").fill("master");
    await demoPage.locator("input[name=port]").fill("8080");
    await demoPage.locator("input[name=license]").fill("GPL-3.0");
    await demoPage
      .locator("select[name=category]")
      .selectOption("diacritization");
    await demoPage
      .locator("form")
      .filter({ has: demoPage.locator("input[name=invite]") })
      .locator("button")
      .click();
    await demoPage.waitForURL("**/ar/deployments/**");
    await demoPage
      .getByRole("heading", { name: "بانتظار نشر يدوي", exact: true })
      .waitFor();
    await sql`update items set title_en='Mishkal', description_en='A demo hosting request for the open source Mishkal Arabic diacritization tool. Runtime review and manual deployment are pending.', metadata=metadata || '{"screenshotDemo":true}'::jsonb where id=(select item_id from deployments where id=${demoPage.url().split("/").pop()!})`;
    await captureScreenshots(demoPage, demoPage.url());
    await demoPage.close();
    checks += 2;
  }
  await page.goto("http://localhost:3210/ar/admin/deployments", {
    waitUntil: "networkidle",
  });
  if (!(await page.textContent("body"))?.includes("Smoke hosted demo"))
    throw new Error("Deployment missing in admin");
  checks++;
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("http://localhost:3210/ar/settings");
  const orgForm = page
    .locator("form")
    .filter({ has: page.locator("input[name=slug]") });
  await orgForm.locator("input[name=title]").fill("Smoke organization");
  await orgForm.locator("input[name=slug]").fill(id + "-org");
  await orgForm.locator("button").click();
  await page.waitForURL("**/ar/org/" + id + "-org");
  checks++;
  await page.goto("http://localhost:3210/ar/submit?tab=external");
  await page.locator("input[name=title]").fill("Smoke external");
  await page
    .locator("textarea[name=description]")
    .fill("دليل خارجي لفحص مسار المراجعة");
  await page.locator("select[name=owner]").selectOption(id + "-org");
  await page
    .locator("input[name=url]")
    .fill("https://github.com/linuxscout/mishkal");
  await page.locator("input[name=license]").fill("GPL-3.0");
  const reservedProxy = (await lookup("github.com", { all: true })).some(
    (a) => !isPublicAddress(a.address),
  );
  const errorCountBeforeExternal = errors.length;
  await page
    .locator("form")
    .filter({ has: page.locator("input[name=url]") })
    .locator("button")
    .click();
  if (reservedProxy) {
    await page.getByRole("heading", { name: "تعذّر إكمال الطلب" }).waitFor();
    const rejected = await db
      .select({ id: items.id })
      .from(items)
      .where(eq(items.owner, id + "-org"))
      .limit(1);
    if (rejected.length)
      throw new Error("Reserved-proxy submission was persisted");
    // This is the expected server-action rejection; retain all other browser errors.
    if (errors.length > errorCountBeforeExternal + 1)
      throw new Error("Unexpected errors during SSRF rejection");
    errors.splice(errorCountBeforeExternal);
    console.log(
      "Production SSRF check PASS: reserved workspace DNS proxy rejected. Positive external-network submission unavailable; downstream review uses an explicit temporary test fixture.",
    );
    await db.insert(items).values({
      id: id + "-external",
      owner: id + "-org",
      slug: id + "-external",
      title: "Smoke external",
      description: "Temporary local workflow fixture; not a public listing",
      category: "morphology",
      url: "https://github.com/linuxscout/mishkal",
      license: "GPL-3.0",
      readme: "Temporary local workflow fixture",
      search: "smoke external",
      metadata: { testFixture: true },
    });
  } else await page.waitForURL("**/ar/settings?submitted=1");
  checks++;
  const [external] = await db
    .select()
    .from(items)
    .where(eq(items.owner, id + "-org"));
  if (!external || external.status !== "pending_review")
    throw new Error("External review queue failed");
  await page.goto("http://localhost:3210/ar/admin/items");
  const review = page.locator("details").filter({
    has: page.locator("summary").filter({ hasText: "Smoke external" }),
  });
  await review.locator("summary").click();
  await review.locator("select[name=status]").selectOption("published");
  await review.locator('input[name=badges][value="عربي أولًا"]').check();
  await review.locator("button").click();
  await page.waitForTimeout(300);
  await page.goto(
    "http://localhost:3210/ar/khalil/" + id + "-org/" + external.slug,
  );
  await page.locator("button[name=action][value=like]").click();
  await page.waitForTimeout(300);
  await page.locator("details.report-disclosure summary").click();
  await page.locator("textarea[name=reason]").fill("Smoke report");
  await page.locator("button[name=action][value=report]").click();
  await page.waitForTimeout(300);
  checks += 3;
  const [likes] =
    await sql`select count(*)::int n from likes where user_id=${id} and item_id=${external.id}`;
  if (likes.n !== 1) throw new Error("Like not persisted");
  await page.goto("http://localhost:3210/ar/admin/articles");
  let editor = page.locator("details").filter({
    has: page.locator("summary").filter({ hasText: "إضافة article" }),
  });
  await editor.locator("summary").click();
  await editor.locator("input[name=title]").fill("Smoke article");
  await editor.locator("input[name=slug]").fill(id);
  await editor.locator("input[name=description]").fill("Smoke description");
  await editor.locator("input[name=author]").fill("Smoke author");
  await editor
    .locator("textarea[name=body]")
    .fill("# عنوان تجريبي\n\nنص لفحص الحفظ والعرض.");
  await editor.locator("select[name=status]").selectOption("published");
  await editor.locator("button").click();
  await page.waitForTimeout(300);
  await page.goto("http://localhost:3210/ar/muqaffa/" + id);
  await page.getByRole("heading", { name: "Smoke article" }).waitFor();
  checks++;
  await page.goto("http://localhost:3210/ar/admin/events");
  editor = page.locator("details").filter({
    has: page.locator("summary").filter({ hasText: "إضافة event" }),
  });
  await editor.locator("summary").click();
  await editor.locator("input[name=title]").fill("Smoke event / Example");
  await editor.locator("input[name=description]").fill("Not a real event");
  await editor.locator("input[name=url]").fill("https://example.com");
  await editor.locator("input[name=start]").fill("2027-01-15T12:00");
  await editor.locator("input[name=isExample]").check();
  await editor.locator("select[name=status]").selectOption("published");
  await editor.locator("button").click();
  await page.waitForTimeout(300);
  const [event] = await contentList("event", { owner: id, limit: 1 });
  await page.goto("http://localhost:3210/ar/okaz/" + event.id);
  await page.getByText("مثال توضيحي", { exact: true }).waitFor();
  checks++;
  await page.goto("http://localhost:3210/ar/admin/deployments");
  const deployment = page.locator("details").filter({
    has: page.locator("summary").filter({ hasText: "Smoke hosted demo" }),
  });
  await deployment.locator("summary").click();
  await deployment.locator("input[name=url]").fill("https://example.com");
  await deployment.locator("button").click();
  await page.waitForTimeout(300);
  const [dep] = await contentList("deployment", { owner: id, limit: 1 });
  if (dep.status !== "running" || dep.data.url !== "https://example.com/")
    throw new Error("Manual deployment update failed");
  checks++;
  await page.goto("http://localhost:3210/ar/settings");
  const revoke = page
    .locator("form")
    .filter({ has: page.getByRole("button", { name: "إلغاء" }) });
  await revoke.locator("button").click();
  await page.waitForTimeout(300);
  const denied = await page.request.post(
    "http://localhost:3210/api/v1/skills/summarize",
    { headers: { Authorization: "Bearer " + key }, data: { text: "نص" } },
  );
  if (denied.status() !== 401)
    throw new Error("Revoked bearer key was accepted");
  checks++;
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(
    `Browser smoke: ${checks}/${checks} checks passed; no unexpected page errors. No browser download.`,
  );
} finally {
  await browser.close();
  await db.delete(likes).where(eq(likes.userId, id));
  await db.delete(apiKeys).where(eq(apiKeys.userId, id));
  await db.delete(items).where(eq(items.owner, id + "-org"));
  await db.delete(items).where(eq(items.owner, id));
  await db.delete(reports).where(eq(reports.createdBy, id));
  await db.delete(events).where(eq(events.createdBy, id));
  await db.delete(articles).where(eq(articles.createdBy, id));
  await db.delete(deployments).where(eq(deployments.createdBy, id));
  await db.delete(organizations).where(eq(organizations.createdBy, id));
  await db.delete(inviteCodes).where(eq(inviteCodes.createdBy, id));
  await db.delete(users).where(eq(users.id, id));
  await sql.end();
}
