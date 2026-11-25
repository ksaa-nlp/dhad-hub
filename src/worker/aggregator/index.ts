import { XMLParser } from "fast-xml-parser";
import robotsParser from "robots-parser";
import { createHash } from "node:crypto";
import { publicUrl, publicFetch } from "../../lib/network";
export const UA = "DhadHubBot/1.0 (+https://dhad.opps.dev/bot)";
export type ImportedEvent = {
  title: string;
  start: string;
  end?: string;
  url: string;
  city: string;
  country?: string;
  description: string;
  online?: boolean;
  type?: string;
};
export function relevant(e: ImportedEvent) {
  return /arab|عرب|ذكاء|اصطناعي|لغة|لغوي|nlp|natural language|machine learning|\bai\b|computational linguistics|\bACL\b|\bNAACL\b|\bEMNLP\b/i.test(
    e.title + " " + e.description,
  );
}
export function dedupe(e: ImportedEvent) {
  return createHash("sha256")
    .update(
      e.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") +
        e.start.slice(0, 10) +
        e.city.toLowerCase(),
    )
    .digest("hex");
}
export function parseRSS(body: string): ImportedEvent[] {
  const d = new XMLParser({ ignoreAttributes: false }).parse(body);
  const list = d.rss?.channel?.item || d.feed?.entry || [];
  return (Array.isArray(list) ? list : [list]).flatMap(
    (x: Record<string, any>) => {
      const start = x["ev:startdate"] || x["event:startdate"] || x["dc:date"];
      return start
        ? [
            {
              title: String(x.title?.["#text"] || x.title || ""),
              start: new Date(start).toISOString(),
              url:
                typeof x.link === "string" ? x.link : x.link?.["@_href"] || "",
              city: String(x["ev:location"] || ""),
              description: String(x.description || x.summary || ""),
            },
          ]
        : [];
    },
  );
}
export function parseICal(body: string): ImportedEvent[] {
  const date = (value: string, key: string) => {
    if (/^\d{8}$/.test(value))
      return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
    if (!/^\d{8}T\d{6}Z?$/.test(value)) return "";
    const iso = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T${value.slice(9, 11)}:${value.slice(11, 13)}:${value.slice(13, 15)}Z`;
    if (value.endsWith("Z")) return iso;
    const zone = key.match(/TZID=([^;:]+)/)?.[1];
    if (!zone) return ""; // Floating times need a source-specific timezone; never guess.
    try {
      const wall = Date.parse(iso);
      let instant = wall;
      for (let i = 0; i < 3; i++) {
        const parts = new Intl.DateTimeFormat("en-GB", {
          timeZone: zone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        }).formatToParts(new Date(instant));
        const p = Object.fromEntries(parts.map((p) => [p.type, p.value]));
        const rendered = Date.UTC(
          +p.year,
          +p.month - 1,
          +p.day,
          +p.hour,
          +p.minute,
          +p.second,
        );
        instant += wall - rendered;
      }
      return new Date(instant).toISOString();
    } catch {
      return "";
    }
  };
  return body
    .replace(/\r?\n[ \t]/g, "")
    .split("BEGIN:VEVENT")
    .slice(1)
    .flatMap((block) => {
      const entries = block
        .split("END:VEVENT")[0]
        .split(/\r?\n/)
        .filter((l) => l.includes(":"))
        .map((l) => [
          l.slice(0, l.indexOf(":")),
          l
            .slice(l.indexOf(":") + 1)
            .replace(/\\n/gi, "\n")
            .replace(/\\,/g, ",")
            .replace(/\\;/g, ";"),
        ]);
      const fields = Object.fromEntries(
        entries.map(([k, v]) => [k.split(";")[0], v]),
      );
      const key =
        entries.find(([k]) => k.split(";")[0] === "DTSTART")?.[0] || "";
      const start = date(fields.DTSTART || "", key);
      return start
        ? [
            {
              title: fields.SUMMARY || "",
              start,
              url: fields.URL || "",
              city: fields.LOCATION || "",
              description: fields.DESCRIPTION || "",
            },
          ]
        : [];
    });
}
export function parseJSONLD(body: string): ImportedEvent[] {
  const out: ImportedEvent[] = [];
  for (const m of body.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      const walk = (v: any) => {
        if (Array.isArray(v)) {
          v.forEach(walk);
          return;
        }
        if (!v || typeof v !== "object") return;
        if ([v["@type"]].flat().includes("Event") && v.startDate) {
          out.push({
            title: String(v.name || ""),
            start: String(v.startDate),
            end: v.endDate,
            url: String(v.url || ""),
            city: String(v.location?.address?.addressLocality || ""),
            country: v.location?.address?.addressCountry,
            online: v.eventAttendanceMode?.includes("Online"),
            description: String(v.description || ""),
          });
        }
        if (v["@graph"]) walk(v["@graph"]);
      };
      walk(JSON.parse(m[1]));
    } catch {}
  }
  return out;
}
const robotsCache = new Map<string, { expires: number; body: string }>(),
  last = new Map<string, number>();
export function allowedByRobots(url: string, body: string) {
  return (
    robotsParser(new URL("/robots.txt", url).href, body).isAllowed(url, UA) !==
    false
  );
}
async function hostDelay(host: string) {
  const delay = Math.max(0, 2000 - (Date.now() - (last.get(host) || 0)));
  if (delay) await new Promise((r) => setTimeout(r, delay));
  last.set(host, Date.now());
}
export async function politeFetch(
  url: string,
  headers: Record<string, string> = {},
) {
  const u = await publicUrl(url);
  let cached = robotsCache.get(u.origin);
  if (!cached || cached.expires < Date.now()) {
    await hostDelay(u.host);
    const r = await publicFetch(new URL("/robots.txt", u), {
      headers: { "User-Agent": UA },
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok && r.status !== 404) throw new Error("robots.txt unavailable");
    cached = {
      expires: Date.now() + 3600000,
      body: r.ok ? await r.text() : "",
    };
    robotsCache.set(u.origin, cached);
  }
  if (!allowedByRobots(url, cached.body))
    throw new Error("Disallowed by robots.txt");
  await hostDelay(u.host);
  return publicFetch(u, {
    headers: { "User-Agent": UA, ...headers },
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
}
