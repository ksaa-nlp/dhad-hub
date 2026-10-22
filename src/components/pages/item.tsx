import { interact } from "@/app/actions";
import { Markdown } from "@/components/markdown";
import { db, sql } from "@/db";
import { items } from "@/db/schema";
import { jsonLd } from "@/lib/utils";
import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const [i] = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.slug, decodeURIComponent(path[2])),
        eq(items.owner, decodeURIComponent(path[1])),
        eq(items.status, "published"),
      ),
    );
  if (!i) notFound();
  const [count] =
    await sql`select count(*)::int as n from likes where item_id=${i.id}`;
  return (
    <div className="wrap page">
      <div className="muted">
        <Link href={`/${lang}/hub`}>{d.hub}</Link> / {i.owner}
      </div>
      <div className="detail-head">
        <div>
          <h1 dir="auto">{i.title}</h1>
          <p>{i.description}</p>
          <div className="chips">
            {i.badges.map((b) => (
              <span key={b} className="chip badge">
                {b}
              </span>
            ))}
          </div>
        </div>
        <a
          className="button"
          href={i.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {d.try} ↗
        </a>
      </div>
      <div className="detail-grid">
        <article className="panel">
          <Markdown text={i.readme || i.description} />
        </article>
        <aside className="panel stack">
          <Link href={`/${lang}/u/${i.owner}`}>@{i.owner}</Link>
          <div>
            {d.license}: {i.license}
          </div>
          <div className="chips">
            {[...i.tags, ...i.dialects].map((t) => (
              <span className="chip" key={t}>
                {t}
              </span>
            ))}
          </div>
          {i.kind === "model" && (
            <>
              <a href={i.url}>Hugging Face ↗</a>
              {i.metadata.fetched ? (
                <div>
                  Downloads: {String(i.metadata.downloads ?? "—")}
                  <br />
                  Likes: {String(i.metadata.likes ?? "—")}
                  <br />
                  {String(i.metadata.pipeline_tag || "")}
                  <br />
                  {String(i.metadata.lastModified || "")}
                </div>
              ) : (
                <p>لم تُجلب البيانات بعد / Metadata not fetched yet</p>
              )}
            </>
          )}
          <form action={interact}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="id" value={i.id} />
            <button name="action" value="like">
              ♡ {d.like} · {count.n}
            </button>
          </form>
          <form className="stack" action={interact}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="id" value={i.id} />
            <label>
              {d.report}
              <textarea name="reason" required maxLength={2000} />
            </label>
            <button name="action" value="report">
              {d.report}
            </button>
          </form>
        </aside>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": i.kind === "dataset" ? "Dataset" : "SoftwareApplication",
            name: i.title,
            description: i.description,
            url: i.url,
            license: i.license,
            applicationCategory: i.category,
          }),
        }}
      />
    </div>
  );
}
