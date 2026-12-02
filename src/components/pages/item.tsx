import { modelIdentity } from "@/lib/artwork";
import { displayOwner, isCuratedListing } from "@/lib/attribution";
import { ItemCard } from "@/components/cards";
import { CodeCard } from "@/components/code-card";
import { ItemPanels } from "@/components/item-panels";
import { hubSearch } from "@/lib/queries";
import {
  finiteNumber,
  formatCount,
  glyphFor,
  languagesFrom,
  libraryFrom,
  modelBlurb,
  repoSlug,
  usageSamples,
  visibleTags,
} from "@/lib/model-card";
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
  const { lang, path, d, u } = await context(props);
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
  let liked = false;
  if (u) {
    const [row] =
      await sql`select id from likes where user_id=${u.id} and item_id=${i.id} limit 1`;
    liked = Boolean(row);
  }
  const meta = (i.metadata || {}) as Record<string, unknown>;
  const tags = Array.isArray(i.tags) ? i.tags : [];
  const dialects = Array.isArray(i.dialects) ? i.dialects : [];
  const pipeline =
    typeof meta.pipeline_tag === "string" ? meta.pipeline_tag : "";
  const maker =
    displayOwner(i) || (typeof meta.author === "string" ? meta.author : "");
  const category =
    categories.find((c) => c[0] === i.category)?.[lang === "en" ? 2 : 1] ||
    i.category;
  const title = i.kind === "model" ? modelIdentity(i.title).display : i.title;
  const slug = i.kind === "model" ? repoSlug(i.title, i.owner) : "";
  const blurb = modelBlurb({
    lang,
    description: i.description,
    author: maker,
    task: pipeline || (i.category !== "models" ? category : ""),
    languages: languagesFrom(tags, dialects, lang),
  });
  const languages = languagesFrom(tags, dialects, lang);
  const library = libraryFrom(tags);
  const chips = visibleTags(
    [...(i.badges || []), ...tags],
    [i.license, pipeline, i.category, i.kind],
    3,
  );
  const downloads = finiteNumber(meta.downloads);
  const recordedLikes = finiteNumber(meta.likes);
  const likes =
    recordedLikes != null && recordedLikes > 0
      ? recordedLikes
      : Number(count.n) || 0;
  const updated = meta.lastModified || original.updatedAt;
  const glyph = glyphFor(i.category, pipeline);
  const samples =
    i.kind === "model" ? usageSamples(slug, pipeline || null, library) : null;
  const readme = (i.readme || "").trim();
  const showReadme =
    readme.length > 40 && readme !== blurb && readme !== i.description;
  const ar = lang === "ar";
  const dash = "—";

  const stats = (
    <aside className="item-stats panel stack" id="specs">
      <h2>{ar ? "المواصفات" : "Specifications"}</h2>
      <dl className="metadata">
        {maker && (
          <>
            <dt>{d.owner}</dt>
            <dd dir="auto">{maker}</dd>
          </>
        )}
        <dt>{d.category}</dt>
        <dd>{category}</dd>
        {pipeline && (
          <>
            <dt>{d.pipeline}</dt>
            <dd dir="ltr">{pipeline}</dd>
          </>
        )}
        <dt>{d.license}</dt>
        <dd>{i.license ? label(i.license, lang) : dash}</dd>
        <dt>{ar ? "اللغات" : "Languages"}</dt>
        <dd>{languages.length ? languages.join(ar ? "، " : ", ") : dash}</dd>
        <dt>{ar ? "المكتبة" : "Library"}</dt>
        <dd dir="ltr">{library || dash}</dd>
        {downloads != null && (
          <>
            <dt>{d.downloads}</dt>
            <dd>{formatCount(downloads, lang)}</dd>
          </>
        )}
        {likes > 0 && (
          <>
            <dt>{d.likes}</dt>
            <dd>{formatCount(likes, lang)}</dd>
          </>
        )}
        <dt>{d.lastModified}</dt>
        <dd>{formatDate(updated, lang)}</dd>
        {meta.fetchedAt ? (
          <>
            <dt>{d.fetchedAt}</dt>
            <dd>{formatDate(meta.fetchedAt, lang, true)}</dd>
          </>
        ) : null}
      </dl>
      {!!dialects.length && (
        <>
          <h3>{d.dialects}</h3>
          <div className="chips">
            {dialects.map((t) => (
              <span className="chip" key={t}>
                {label(t, lang)}
              </span>
            ))}
          </div>
        </>
      )}
      {i.kind === "model" && !meta.fetched && <p>{d.metadataMissing}</p>}
      <details className="report-disclosure">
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
  );

  return (
    <div className="wrap page">
      <div className="muted">
        <Link href={`/${lang}/khalil`}>{d.hub}</Link>
        {maker && <> › {maker}</>}
      </div>
      <header className="item-sheet">
        <div className="item-sheet-main">
          <span className="task-glyph" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={glyph.icon} />
            </svg>
          </span>
          <div>
            {isCuratedListing(i) ? (
              maker && <span className="owner">{maker}</span>
            ) : (
              <Link href={`/${lang}/u/${i.owner}`} className="owner" dir="auto">
                {maker || i.owner}
              </Link>
            )}
            <h1 dir="auto">{title}</h1>
            {slug && (
              <p className="repo-id" dir="ltr">
                <bdi>{slug}</bdi>
              </p>
            )}
            {chips.length > 0 && (
              <div className="chips">
                {chips.map((chip) => (
                  <span className="chip" key={chip}>
                    {label(chip, lang)}
                  </span>
                ))}
              </div>
            )}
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
            <button
              className={`secondary like-button${liked ? " is-on" : ""}`}
              name="action"
              value="like"
              aria-pressed={liked}
            >
              <span>{liked ? (ar ? "مُعجب به" : "Liked") : d.like}</span>
              {Number(count.n) > 0 && (
                <bdi>{formatCount(Number(count.n), lang)}</bdi>
              )}
            </button>
          </form>
        </div>
      </header>
      <dl className="metric-row">
        {downloads != null && (
          <div>
            <dt>{d.downloads}</dt>
            <dd>{formatCount(downloads, lang)}</dd>
          </div>
        )}
        {likes > 0 && (
          <div>
            <dt>{d.likes}</dt>
            <dd>{formatCount(likes, lang)}</dd>
          </div>
        )}
        <div>
          <dt>{d.license}</dt>
          <dd>{i.license ? label(i.license, lang) : dash}</dd>
        </div>
        <div>
          <dt>{ar ? "اللغات" : "Languages"}</dt>
          <dd>{languages.length ? languages.join(ar ? "، " : ", ") : dash}</dd>
        </div>
        <div>
          <dt>{ar ? "المكتبة" : "Library"}</dt>
          <dd dir="ltr">{library || dash}</dd>
        </div>
        <div>
          <dt>{d.lastModified}</dt>
          <dd>{formatDate(updated, lang)}</dd>
        </div>
      </dl>
      <ItemPanels
        labels={{
          overview: ar ? "نظرة عامة" : "Overview",
          specs: ar ? "المواصفات" : "Specifications",
          related: ar ? "ذات صلة" : "Related",
        }}
        overview={
          <article className="panel stack" id="overview">
            <h2>{ar ? "نظرة عامة" : "Overview"}</h2>
            <p dir="auto">{blurb}</p>
            {showReadme && <Markdown text={readme} />}
            {samples && (
              <CodeCard
                lang={lang}
                title={ar ? "مثال استخدام" : "Usage example"}
                note={pipeline || library || (ar ? "مثال" : "Example")}
                samples={samples}
              />
            )}
          </article>
        }
        specs={stats}
        related={
          <section id="related">
            <h2>{ar ? "ذات صلة" : "Related"}</h2>
            <div className="cards results-media">
              {related.items
                .filter((x) => x.id !== i.id)
                .slice(0, 6)
                .map((x) => (
                  <ItemCard item={x} lang={lang} key={x.id} />
                ))}
            </div>
            {!related.items.filter((x) => x.id !== i.id).length && (
              <div className="empty">{d.empty}</div>
            )}
          </section>
        }
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": i.kind === "dataset" ? "Dataset" : "SoftwareApplication",
            name: i.title,
            description: blurb,
            url: i.url,
            license: i.license,
            applicationCategory: i.category,
          }),
        }}
      />
    </div>
  );
}
