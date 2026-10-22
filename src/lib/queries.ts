import { db, sql } from "@/db";
import { items, records } from "@/db/schema";
import { eq } from "drizzle-orm";
import { normalizeArabic } from "./utils";
export async function hubSearch(p: Record<string, string | undefined> = {}) {
  const requestedPage = Number(p.page);
  const page = Number.isSafeInteger(requestedPage)
      ? Math.max(1, Math.min(100000, requestedPage))
      : 1,
    query = normalizeArabic((p.q || "").slice(0, 200));
  const rows =
    await sql`select i.*, (select count(*)::int from likes l where l.item_id=i.id) as like_count from items i where status='published' and search ilike ${"%" + query + "%"} and (${p.kind || ""}='' or kind=${p.kind || ""}) and (${p.category || ""}='' or category=${p.category || ""}) and (${p.license || ""}='' or license=${p.license || ""}) and (${p.task || ""}='' or metadata->>'pipeline_tag'=${p.task || ""} or tags ? ${p.task || ""}) and (${p.dialect || ""}='' or dialects ? ${p.dialect || ""}) and (${p.badge || ""}='' or badges ? ${p.badge || ""}) order by case when ${p.sort || "trending"}='liked' then (select count(*) from likes l where l.item_id=i.id)::float when ${p.sort || "trending"}='newest' then extract(epoch from i.created_at) when ${p.sort || "trending"}='updated' then extract(epoch from i.updated_at) else (select count(*)*10 from likes l where l.item_id=i.id and l.created_at>now()-interval '7 days')+1/(1+extract(epoch from now()-i.created_at)/86400) end desc limit 13 offset ${(page - 1) * 12}`;
  return { items: rows.slice(0, 12), more: rows.length > 12, page };
}
export async function publicRecords(type: string) {
  return db
    .select()
    .from(records)
    .where(eq(records.type, type))
    .then((r) => r.filter((x) => x.status === "published"));
}
