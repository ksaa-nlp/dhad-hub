import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { eventSeed } from "../src/db/events.seed";
import { academySeed } from "../src/db/academies.seed";
import { academyLogos } from "../src/lib/academy-logos";

const slugs = new Set(academySeed.map((a) => a.slug));
const types = ["conference", "expo", "meetup", "workshop", "webinar"];

describe("verified events seed", () => {
  it("has unique ids, a source link and a known academy for every event", () => {
    expect(new Set(eventSeed.map((e) => e.id)).size).toBe(eventSeed.length);
    for (const e of eventSeed) {
      expect(e.sourceUrl).toMatch(/^https:\/\/(x\.com\/[A-Za-z0-9_]+\/status\/\d+|[^/]+\/)/);
      expect(e.url).toMatch(/^https:\/\//);
      expect(slugs.has(e.academyId)).toBe(true);
      expect(types).toContain(e.type);
      expect(e.title).toMatch(/[\u0600-\u06FF]/);
    }
  });
  it("uses Gregorian ISO dates with a sane range", () => {
    for (const e of eventSeed) {
      const start = new Date(e.startsAt);
      expect(Number.isFinite(start.getTime())).toBe(true);
      expect(start.getUTCFullYear()).toBe(2026);
      if (e.endsAt) expect(new Date(e.endsAt).getTime()).toBeGreaterThanOrEqual(start.getTime());
    }
  });
  it("pins an event only when its venue is published and located", () => {
    for (const e of eventSeed) {
      if (e.lat != null || e.lng != null) {
        expect(e.lat).not.toBeNull();
        expect(e.lng).not.toBeNull();
        expect(e.venue).not.toBe("");
        expect(e.coordSource).toMatch(/^https:\/\//);
      } else expect(e.coordSource).toBeNull();
      if (e.online) expect(e.lat).toBeNull();
    }
  });
});

describe("academy logos", () => {
  it("are local files with an https source for known academies", () => {
    for (const [slug, l] of Object.entries(academyLogos)) {
      expect(slugs.has(slug)).toBe(true);
      expect(l.src).toMatch(/^\/logos\/academies\//);
      expect(existsSync(join(process.cwd(), "public", l.src))).toBe(true);
      expect(l.sourceUrl).toMatch(/^https:\/\//);
    }
  });
});
