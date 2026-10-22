import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import {
  normalizeArabic,
  slugify,
  hashKey,
  newKey,
  jsonLd,
} from "../src/lib/utils";
import { ar } from "../src/i18n/ar";
import { en } from "../src/i18n/en";
import { ManualProvider, CoolifyProvider } from "../src/lib/deploy/provider";
import {
  skillProvider,
  NotConfigured,
  OpenAICompatibleProvider,
  HFInferenceProvider,
} from "../src/lib/skills";
import {
  parseRSS,
  parseICal,
  parseJSONLD,
  allowedByRobots,
  dedupe,
  relevant,
} from "../src/worker/aggregator";
import { Markdown } from "../src/components/markdown";
import robots from "../src/app/robots";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
describe("Arabic and dictionaries", () => {
  it("normalizes search variants", () =>
    expect(normalizeArabic("إِدَارَة آلى ـ أ")).toBe("اداره الي  ا"));
  it("preserves Arabic slugs", () =>
    expect(slugify("مقدمة في التشكيل الآلي!")).toBe("مقدمة-في-التشكيل-الآلي"));
  it("has dictionary parity", () =>
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort()));
});
describe("keys", () => {
  it("uses SHA256 and random secrets", () => {
    const a = newKey(),
      b = newKey();
    expect(a.key).toMatch(/^dhad_/);
    expect(a.hash).toHaveLength(64);
    expect(hashKey(a.key)).toBe(a.hash);
    expect(a.key).not.toBe(b.key);
    expect(a.hash).not.toContain(a.key);
  });
});
describe("deploy", () => {
  it("queues manually without configuration", async () =>
    expect(await new ManualProvider().deploy()).toEqual({
      status: "pending_manual",
    }));
  it("sends Coolify git payload using mocked fetch only", async () => {
    vi.stubEnv("COOLIFY_API_URL", "https://coolify.example");
    vi.stubEnv("HOSTED_APPS_DOMAIN", "apps.example");
    const f = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ uuid: "app-id" }));
    const d = await new CoolifyProvider().deploy({
      slug: "demo",
      repo: "https://github.com/a/b",
      branch: "main",
      port: 3000,
      dockerfile: "/Dockerfile",
    });
    expect(d.status).toBe("queued");
    expect(f.mock.calls[0][0]).toBe(
      "https://coolify.example/api/v1/applications/public",
    );
    expect(JSON.parse(String(f.mock.calls[0][1]?.body))).toMatchObject({
      git_branch: "main",
      ports_exposes: "3000",
      domains: "https://demo.apps.example",
    });
  });
  it("uses docker image endpoint", async () => {
    vi.stubEnv("COOLIFY_API_URL", "https://coolify.example");
    const f = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ uuid: "a" }));
    await new CoolifyProvider().deploy({
      slug: "a",
      image: "example/image:1",
      branch: "main",
      port: 80,
      dockerfile: "/Dockerfile",
    });
    expect(String(f.mock.calls[0][0])).toContain("/applications/dockerimage");
  });
});
describe("skills", () => {
  it("fails explicitly without configuration", () => {
    vi.stubEnv("HF_TOKEN", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    expect(() => skillProvider()).toThrow(NotConfigured);
  });
  it("returns mocked OpenAI output", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ choices: [{ message: { content: "ملخص" } }] }),
    );
    expect(await new OpenAICompatibleProvider().run("summarize", "نص")).toBe(
      "ملخص",
    );
  });
  it("returns mocked HF output", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json([{ label: "positive" }]),
    );
    expect(await new HFInferenceProvider().run("sentiment", "جميل")).toEqual([
      { label: "positive" },
    ]);
  });
});
describe("aggregator fixtures", () => {
  it("respects robots disallow", () => {
    expect(
      allowedByRobots(
        "https://example.org/private/events",
        "User-agent: DhadHubBot\nDisallow: /private",
      ),
    ).toBe(false);
    expect(
      allowedByRobots(
        "https://example.org/events",
        "User-agent: *\nDisallow: /private",
      ),
    ).toBe(true);
  });
  it("parses event RSS without treating publication date as start", () => {
    const e = parseRSS(
      "<rss><channel><item><title>Arabic NLP</title><ev:startdate>2027-01-10</ev:startdate><link>https://example.org/e</link></item></channel></rss>",
    );
    expect(e).toHaveLength(1);
    expect(e[0].start).toContain("2027-01-10");
    expect(
      parseRSS(
        "<rss><channel><item><title>News</title><pubDate>2027-01-10</pubDate></item></channel></rss>",
      ),
    ).toEqual([]);
  });
  it("parses folded iCal", () => {
    const e = parseICal(
      "BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:Arabic NLP\nDTSTART:20270110T120000Z\nURL:https://example.org/e\nLOCATION:Riyadh\nDESCRIPTION:Natural language\n processing\nEND:VEVENT\nEND:VCALENDAR",
    );
    expect(e[0].start).toBe("2027-01-10T12:00:00Z");
    expect(e[0].description).toBe("Natural languageprocessing");
  });
  it("preserves the actual iCal timezone instant", () => {
    const e = parseICal(
      "BEGIN:VEVENT\nSUMMARY:Arabic NLP\nDTSTART;TZID=Etc/GMT+12:20270110T235959\nEND:VEVENT",
    );
    expect(e[0].start).toBe("2027-01-11T11:59:59.000Z");
  });
  it("parses JSONLD graphs", () => {
    const e = parseJSONLD(
      '<script type="application/ld+json">{"@graph":[{"@type":"Event","name":"Arabic AI","startDate":"2027-01-10","url":"https://example.org/e","location":{"address":{"addressLocality":"Riyadh"}}}]}</script>',
    );
    expect(e[0].city).toBe("Riyadh");
  });
  it("deduplicates normalized titles and filters relevance", () => {
    const a = {
      title: "Arabic NLP!",
      start: "2027-01-10",
      city: "Riyadh",
      url: "https://a",
      description: "",
    };
    expect(dedupe(a)).toBe(
      dedupe({ ...a, title: "arabic nlp", url: "https://b" }),
    );
    expect(relevant(a)).toBe(true);
    expect(relevant({ ...a, title: "Cooking class" })).toBe(false);
  });
});
it("strips executable markdown", () => {
  const html = renderToStaticMarkup(
    <Markdown
      text={"Hello<script>alert(1)</script>\n\n[bad](javascript:alert(1))"}
    />,
  );
  expect(html).not.toContain("<script");
  expect(html).not.toContain('href="javascript:');
});
it("escapes JSONLD script closing", () =>
  expect(jsonLd({ title: "</script>" })).not.toContain("</script>"));
it("robots points to sitemap and hides admin", () => {
  expect(robots().sitemap).toContain("/sitemap.xml");
  expect(robots().rules[0].disallow).toContain("/ar/admin");
});
