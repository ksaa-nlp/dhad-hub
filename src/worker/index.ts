import { db, sql } from "../db";
import { records, eventSources } from "../db/schema";
import { eq, and } from "drizzle-orm";
import {
  politeFetch,
  parseRSS,
  parseICal,
  parseJSONLD,
  relevant,
  dedupe,
} from "./aggregator";
import { deployProvider } from "../lib/deploy/provider";
export async function aggregate() {
  const sources = await db.select().from(eventSources);
  for (const s of sources.filter((s) => s.data.enabled).slice(0, 20)) {
    try {
      const headers: Record<string, string> = {};
      if (s.data.etag) headers["If-None-Match"] = String(s.data.etag);
      if (s.data.modified)
        headers["If-Modified-Since"] = String(s.data.modified);
      const r = await politeFetch(String(s.data.url), headers);
      if (r.status === 304) continue;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const body = (await r.text()).slice(0, 2000000);
      const events = (
        s.data.format === "rss"
          ? parseRSS
          : s.data.format === "ical"
            ? parseICal
            : parseJSONLD
      )(body).filter(relevant);
      for (const event of events.slice(0, 100)) {
        if (!Number.isFinite(Date.parse(event.start))) continue;
        const id = dedupe(event);
        const existing = await db
          .select()
          .from(records)
          .where(eq(records.type, "event"));
        if (
          existing.some(
            (x) => x.id === id || (event.url && x.data.url === event.url),
          )
        )
          continue;
        await db
          .insert(records)
          .values({
            id,
            type: "event",
            status: s.data.trusted ? "published" : "pending",
            data: {
              ...event,
              url: event.url || String(s.data.url),
              sourceUrl: String(s.data.url),
              imported: true,
              isExample: false,
              sourceId: s.id,
            },
          })
          .onConflictDoNothing();
      }
      await db
        .update(eventSources)
        .set({
          data: {
            ...s.data,
            etag: r.headers.get("etag"),
            modified: r.headers.get("last-modified"),
            lastChecked: new Date().toISOString(),
            error: null,
          },
        })
        .where(eq(eventSources.id, s.id));
    } catch (e) {
      await db
        .update(eventSources)
        .set({
          data: {
            ...s.data,
            error: e instanceof Error ? e.message : "Fetch failed",
          },
        })
        .where(eq(eventSources.id, s.id));
    }
  }
}
async function poll() {
  const rows = await db
    .select()
    .from(records)
    .where(eq(records.type, "deployment"));
  for (const row of rows.filter((r) =>
    ["queued", "building"].includes(r.status),
  )) {
    try {
      const status = await deployProvider().status(String(row.data.uuid));
      if (status !== row.status)
        await db
          .update(records)
          .set({
            status,
            data: {
              ...row.data,
              timeline: [
                ...(Array.isArray(row.data.timeline) ? row.data.timeline : []),
                { status, at: new Date().toISOString() },
              ],
            },
          })
          .where(eq(records.id, row.id));
      if (status === "running" && row.data.url) {
        const { items } = await import("../db/schema");
        await db
          .update(items)
          .set({ url: String(row.data.url) })
          .where(eq(items.id, row.id));
      }
    } catch {}
  }
}
async function main() {
  let nextAggregate = 0;
  do {
    if (Date.now() >= nextAggregate) {
      await aggregate();
      nextAggregate =
        Date.now() +
        (Number(process.env.EVENTS_CRON_EVERY_HOURS) || 6) * 3600000;
    }
    await poll();
    await sql`delete from rate_limits where expires_at < now()`;
    if (process.argv.includes("--once")) break;
    await new Promise((r) => setTimeout(r, 60000));
  } while (true);
  await sql.end();
}
main().catch(() => {
  console.error("Worker failed");
  process.exit(1);
});
