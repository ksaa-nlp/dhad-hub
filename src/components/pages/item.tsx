import { modelIdentity } from "@/lib/artwork";
import { displayOwner, isCuratedListing } from "@/lib/attribution";
import { Artwork } from "@/components/design";
import { Rail } from "@/components/motion";
import { ItemCard } from "@/components/cards";
import { hubSearch } from "@/lib/queries";
import { interact } from "@/app/actions";
import { Markdown } from "@/components/markdown";
import { db, sql } from "@/db";
import { items } from "@/db/schema";
import { categories, formatDate, label, localized } from "@/i18n";
import { jsonLd } from "@/lib/utils";
import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, d } = await context(props);
  const [original] = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.slug, decodeURIComponent(path[2])),
        eq(items.owner, decodeURIComponent(path[1])),
        eq(items.status, "published"),
      ),
    );
  if (!original) notFound();
  const i = localized(original, lang);
  const related = await hubSearch({ category: i.category });
  const [count] =
    await sql`select count(*)::int as n from likes where item_id=${i.id}`;
  const category =
    categories.find((c) => c[0] === i.category)?.[lang === "en" ? 2 : 1] ||
    i.category;
  return (
    <div className="wrap page">
      <div className="muted">
        <Link href={`/${lang}/khalil`}>{d.hub}</Link>
        {displayOwner(i) && (
          <>
            {" "}
            ›{" "}
            <span translate={isCuratedListing(i) ? undefined : "no"}>
              {displayOwner(i)}
            </span>
          </>
        )}
      </div>
      <header className="detail-head panel item-header">
        <Artwork
          title={i.title}
          category={i.category}
          owner={displayOwner(i)}
          model={i.kind === "model"}
        />
        <div className="item-heading">
          {isCuratedListing(i) ? (
            displayOwner(i) && <span className="muted">{displayOwner(i)}</span>
          ) : (
            <Link
              href={`/${lang}/u/${i.owner}`}
              className="muted"
              translate="no"
            >
              @{i.owner}
            </Link>
          )}
          <h1 dir="auto" translate={i.kind === "model" ? "no" : undefined}>
            {i.kind === "model" ? modelIdentity(i.title).display : i.title}
          </h1>
          {i.kind === "model" && (
            <p className="repo-id" dir="ltr" translate="no">
              {i.title.includes("/") ? i.title : `${i.owner}/${i.title}`}
            </p>
          )}
          <p>{i.description}</p>
          <div className="chips">
            <span className="chip badge">{label(i.kind, lang)}</span>
            <span className="chip">{category}</span>
            {i.badges.map((b) => (
              <span className="chip badge" key={b}>
                {label(b, lang)}
              </span>
            ))}
            <span className="chip">{label(i.license, lang)}</span>
          </div>
        </div>
        <div className="stack item-actions">
          <a
            className="button"
            href={i.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {i.url.includes("github.com") || i.kind === "model"
              ? i.kind === "model"
                ? d.originalSource
                : d.openSource
              : d.try}{" "}
            ↗
          </a>
          <form action={interact}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="id" value={i.id} />
            <button className="secondary" name="action" value="like">
              ♡ {d.like} · {count.n}
            </button>
          </form>
        </div>
      </header>
      <nav className="tabs">
        <a href="#overview">{lang === "ar" ? "نظرة عامة" : "Overview"}</a>
        <a href="#specs">{lang === "ar" ? "المواصفات" : "Specifications"}</a>
        <a href="#related">{lang === "ar" ? "ذات صلة" : "Related"}</a>
      </nav>
      <div className="detail-grid" id="overview">
        <article className="panel">
          <h2>{i.kind === "model" ? d.description : d.readme}</h2>
          <Markdown
            text={
              i.kind === "model" ? i.description : i.readme || i.description
            }
          />
        </article>
        <aside className="stack" id="specs">
          <div className="panel stack">
            <h2>{d.about}</h2>
            <dl className="metadata">
              {displayOwner(i) && (
                <>
                  <dt>{d.owner}</dt>
                  <dd
                    dir="auto"
                    translate={isCuratedListing(i) ? undefined : "no"}
                  >
                    {displayOwner(i)}
                  </dd>
                </>
              )}
              <dt>{d.category}</dt>
              <dd>{category}</dd>
              <dt>{d.license}</dt>
              <dd>{label(i.license, lang)}</dd>
            </dl>
            {!!i.dialects.length && (
              <>
                <h3>{d.dialects}</h3>
                <div className="chips">
                  {i.dialects.map((t) => (
                    <span className="chip" key={t}>
                      {label(t, lang)}
                    </span>
                  ))}
                </div>
              </>
            )}
            {!!i.tags.length && (
              <>
                <h3>{d.tags}</h3>
                <div className="chips">
                  {i.tags.map((t) => (
                    <span className="chip" key={t} translate="no">
                      {t}
                    </span>
                  ))}
                </div>
              </>
            )}
            {i.kind === "model" && (
              <>
                <a href={i.url} target="_blank" rel="noopener noreferrer">
                  {d.originalSource} ↗
                </a>
                {i.metadata.fetched ? (
                  <dl className="metadata">
                    <dt>{d.pipeline}</dt>
                    <dd>
                      {label(String(i.metadata.pipeline_tag || "—"), lang)}
                    </dd>
                    <dt>{d.downloads}</dt>
                    <dd>
                      {Number(i.metadata.downloads || 0).toLocaleString(
                        lang === "en" ? "en-GB" : "ar-SA-u-nu-latn",
                      )}
                    </dd>
                    <dt>{d.likes}</dt>
                    <dd>{String(i.metadata.likes ?? "—")}</dd>
                    <dt>{d.lastModified}</dt>
                    <dd>{formatDate(i.metadata.lastModified, lang)}</dd>
                    <dt>{d.fetchedAt}</dt>
                    <dd>{formatDate(i.metadata.fetchedAt, lang, true)}</dd>
                  </dl>
                ) : (
                  <p>{d.metadataMissing}</p>
                )}
              </>
            )}
          </div>
          <details className="panel report-disclosure">
            <summary>{d.report}</summary>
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
          </details>
        </aside>
      </div>
      <section className="section" id="related">
        <h2>{lang === "ar" ? "ذات صلة" : "Related"}</h2>
        <Rail label={lang === "ar" ? "ذات صلة" : "Related"}>
          {related.items
            .filter((x) => x.id !== i.id)
            .slice(0, 5)
            .map((x) => (
              <ItemCard item={x} lang={lang} key={x.id} />
            ))}
        </Rail>
      </section>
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
