import { writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { db, sql } from "../db";
import {
  events,
  eventSources,
  deployments,
  deploymentHistory,
  items,
} from "../db/schema";
import { and, eq, or, inArray, asc } from "drizzle-orm";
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
  const sources = await db
    .select()
    .from(eventSources)
    .where(eq(eventSources.enabled, true))
    .orderBy(asc(eventSources.lastRunAt))
    .limit(20);
  for (const s of sources) {
    try {
      const headers: Record<string, string> = {};
      if (s.etag) headers["If-None-Match"] = s.etag;
      if (s.lastModified) headers["If-Modified-Since"] = s.lastModified;
      const r = await politeFetch(s.url, headers);
      if (r.status === 304) {
        await db
          .update(eventSources)
          .set({ lastRunAt: new Date(), lastStatus: "304" })
          .where(eq(eventSources.id, s.id));
        continue;
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const body = (await r.text()).slice(0, 2000000);
      const parsed = (
        s.kind === "rss"
          ? parseRSS
          : s.kind === "ical"
            ? parseICal
            : parseJSONLD
      )(body)
        .filter(relevant)
        .slice(0, 100);
      for (const e of parsed) {
        if (!Number.isFinite(Date.parse(e.start))) continue;
        const hash = dedupe(e);
        const [existing] = await db
          .select({ id: events.id })
          .from(events)
          .where(
            or(
              eq(events.dedupeHash, hash),
              ...(e.url ? [eq(events.url, e.url)] : []),
            ),
          )
          .limit(1);
        if (existing) {
          // A source can become trusted after its first moderated import.
          // Publish only matched pending imports from that same source.
          if (s.trusted) await db.update(events).set({ status: "published", updatedAt: new Date() }).where(and(eq(events.id, existing.id), eq(events.sourceId,s.id), eq(events.status,"pending"), eq(events.imported,true)));
          continue;
        }
        await db
          .insert(events)
          .values({
            id: hash,
            dedupeHash: hash,
            title: e.title,
            description: e.description,
            type: e.type || "conference",
            startsAt: new Date(e.start),
            endsAt: e.end ? new Date(e.end) : null,
            url: e.url || s.url,
            city: e.city,
            country: e.country || "",
            online: e.online || false,
            sourceId: s.id,
            sourceUrl: s.url,
            imported: true,
            status: s.trusted ? "published" : "pending",
          })
          .onConflictDoNothing();
      }
      await db
        .update(eventSources)
        .set({
          etag: r.headers.get("etag"),
          lastModified: r.headers.get("last-modified"),
          lastRunAt: new Date(),
          lastStatus: "200",
          updatedAt: new Date(),
        })
        .where(eq(eventSources.id, s.id));
    } catch (e) {
      await db
        .update(eventSources)
        .set({
          lastRunAt: new Date(),
          lastStatus: e instanceof Error ? e.message : "Fetch failed",
        })
        .where(eq(eventSources.id, s.id));
    }
  }
}
async function poll() {
  const rows = await db
    .select()
    .from(deployments)
    .where(inArray(deployments.status, ["queued", "building"]))
    .limit(100);
  for (const row of rows) {
    try {
      const status = (await deployProvider().status(
        row.externalId || "",
      )) as typeof row.status;
      if (status !== row.status)
        await db.transaction(async (tx) => {
          await tx
            .update(deployments)
            .set({ status, updatedAt: new Date() })
            .where(eq(deployments.id, row.id));
          await tx
            .insert(deploymentHistory)
            .values({ id: randomUUID(), deploymentId: row.id, status });
        });
      if (status === "running" && row.liveUrl)
        await db
          .update(items)
          .set({ url: row.liveUrl })
          .where(eq(items.id, row.itemId));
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
    await writeFile("/tmp/dhad-worker-health", String(Date.now()));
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
