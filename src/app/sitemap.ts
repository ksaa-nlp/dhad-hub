import { db } from "@/db";
import { academies, items } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { publicRecords } from "@/lib/queries";
import { site } from "@/lib/utils";
// Reads the database, so render per request instead of at build time
// (the Docker build has no database).
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const all = await db
    .select()
    .from(items)
    .where(eq(items.status, "published"))
    .orderBy(asc(items.id))
    .limit(10000);
  const academyRows = await db.select().from(academies);
  const events = await publicRecords("event", { limit: 1000 });
  const localized = await Promise.all(
    ["ar", "en"].map(async (lang) => {
      const articles = await publicRecords("article", {
        language: lang,
        limit: 1000,
      });
      return [
        ...[
          "",
          "/khalil",
          "/okaz",
          "/duali",
          "/muqaffa",
          "/about",
          "/docs/api",
        ].map((p) => ({ url: `${site()}/${lang}${p}` })),
        ...all.map((i) => ({
          url: `${site()}/${lang}/khalil/${encodeURIComponent(i.owner)}/${encodeURIComponent(i.slug)}`,
          lastModified: i.updatedAt,
        })),
        ...articles.map((a) => ({
          url: `${site()}/${lang}/muqaffa/${encodeURIComponent(String(a.data.slug))}`,
          lastModified: a.createdAt,
        })),
        ...academyRows.map((a) => ({
          url: `${site()}/${lang}/okaz/academies/${a.slug}`,
        })),
        ...events.map((e) => ({ url: `${site()}/${lang}/okaz/${e.id}` })),
      ];
    }),
  );
  return localized.flat();
}
