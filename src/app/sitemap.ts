export const dynamic = "force-dynamic";
import { db } from "@/db";
import { items } from "@/db/schema";
import { eq } from "drizzle-orm";
import { publicRecords } from "@/lib/queries";
import { site } from "@/lib/utils";
export default async function sitemap() {
  const all = await db
    .select()
    .from(items)
    .where(eq(items.status, "published"));
  const articles = await publicRecords("article"),
    events = await publicRecords("event");
  return ["ar", "en"].flatMap((lang) => [
    ...[
      "",
      "/hub",
      "/events",
      "/skills",
      "/articles",
      "/about",
      "/docs/api",
    ].map((p) => ({ url: `${site()}/${lang}${p}` })),
    ...all.map((i) => ({
      url: `${site()}/${lang}/hub/${encodeURIComponent(i.owner)}/${encodeURIComponent(i.slug)}`,
      lastModified: i.updatedAt,
    })),
    ...articles
      .filter((a) => a.data.language === lang)
      .map((a) => ({
        url: `${site()}/${lang}/articles/${encodeURIComponent(String(a.data.slug))}`,
        lastModified: a.createdAt,
      })),
    ...events.map((e) => ({ url: `${site()}/${lang}/events/${e.id}` })),
  ]);
}
