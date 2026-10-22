import { dictionary } from "@/i18n";
import { publicRecords } from "@/lib/queries";
import { site } from "@/lib/utils";
export const dynamic = "force-dynamic";
const xml = (s: unknown) =>
  String(s).replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
export async function GET(
  _: Request,
  { params }: { params: Promise<{ lang: string }> },
) {
  const { lang } = await params;
  if (!["ar", "en"].includes(lang))
    return new Response("Not found", { status: 404 });
  const articles = await publicRecords("article", {
    language: lang,
    limit: 100,
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${xml(dictionary(lang).articles)}</title>
<link>${xml(site() + "/" + lang + "/muqaffa")}</link>
<description>${xml(dictionary(lang).articlesSubtitle)}</description>
<language>${lang}</language>${articles
      .map(
        (a) => `<item>
<title>${xml(a.data.title)}</title>
<link>${xml(site() + "/" + lang + "/muqaffa/" + encodeURIComponent(String(a.data.slug)))}</link>
<guid>${xml(a.id)}</guid>
<description>${xml(a.data.description)}</description>
<pubDate>${a.createdAt.toUTCString()}</pubDate>
</item>`,
      )
      .join("")}
</channel>
</rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
