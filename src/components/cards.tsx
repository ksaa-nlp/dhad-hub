import { modelIdentity } from "@/lib/artwork";
import { readingMinutes } from "@/lib/reading";
import { displayOwner } from "@/lib/attribution";
import {
  finiteNumber,
  formatCount,
  glyphFor,
  languagesFrom,
  modelBlurb,
  visibleTags,
} from "@/lib/model-card";
import Link from "next/link";
import {
  dictionary,
  categories,
  formatDate,
  formatEventTitle,
  label,
  localized,
} from "@/i18n";
export function ItemCard({
  item: original,
  lang,
}: {
  item: Record<string, any>;
  lang: string;
}) {
  const i = localized(original as any, lang);
  const d = dictionary(lang);
  const meta = (original.metadata || i.metadata || {}) as Record<
    string,
    unknown
  >;
  const category = categories.find((c) => c[0] === i.category);
  const categoryName =
    category?.[lang === "ar" ? 1 : 2] ||
    (i.kind === "model" ? d.model : i.category);
  const pipeline =
    typeof meta.pipeline_tag === "string" ? meta.pipeline_tag : "";
  const maker =
    displayOwner(i) || (typeof meta.author === "string" ? meta.author : "");
  const tags = Array.isArray(i.tags) ? (i.tags as string[]) : [];
  const dialects = Array.isArray(i.dialects) ? (i.dialects as string[]) : [];
  const title = i.kind === "model" ? modelIdentity(i.title).display : i.title;
  const blurb = modelBlurb({
    lang,
    description: i.description,
    author: maker,
    task: pipeline || (i.category !== "models" ? categoryName : ""),
    languages: languagesFrom(tags, dialects, lang),
  });
  const chips = [
    categoryName,
    ...visibleTags(
      tags,
      [i.license, pipeline, i.category, ...(i.badges || [])],
      2,
    ).map((tag) => label(tag, lang)),
  ]
    .filter(Boolean)
    .slice(0, 3);
  const downloads = finiteNumber(meta.downloads);
  const hfLikes = finiteNumber(meta.likes);
  const siteLikes = finiteNumber(original.like_count ?? i.like_count);
  const likes = hfLikes != null && hfLikes > 0 ? hfLikes : siteLikes;
  const when = meta.lastModified || original.updated_at || original.updatedAt;
  const glyph = glyphFor(i.category, pipeline);
  const logo =
    typeof meta.logoUrl === "string" && /^https?:\/\//.test(meta.logoUrl)
      ? meta.logoUrl
      : "";
  return (
    <article className="card item-media model-card">
      <Link
        className="model-card-link"
        href={`/${lang}/khalil/${i.owner}/${i.slug}`}
      >
        <div className="model-card-top">
          <span className="task-glyph" aria-hidden="true">
            {logo ? (
              <img
                src={logo}
                alt=""
                width={22}
                height={22}
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            ) : (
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
            )}
          </span>
          <div>
            <h3 className="model-card-name" dir="auto">
              {title}
            </h3>
            {maker ? (
              <div className="owner" dir="auto">
                {maker}
              </div>
            ) : null}
          </div>
        </div>
        <p className="model-card-blurb" dir="auto">
          {blurb}
        </p>
        {chips.length > 0 && (
          <div className="chips">
            {chips.map((chip) => (
              <span className="chip" key={chip}>
                {chip}
              </span>
            ))}
          </div>
        )}
      </Link>
      <div className="model-card-foot">
        {downloads != null && (
          <span className="model-stat">
            <bdi>{formatCount(downloads, lang)}</bdi>
            <span>{d.downloads}</span>
          </span>
        )}
        {likes != null && likes > 0 && (
          <span className="model-stat">
            <span aria-hidden="true">♡</span>
            <bdi>{formatCount(likes, lang)}</bdi>
          </span>
        )}
        {i.license ? (
          <span className="chip">{label(i.license, lang)}</span>
        ) : null}
        {when ? <time>{formatDate(when, lang)}</time> : null}
      </div>
    </article>
  );
}
export function ArticleCard({
  article: a,
  lang,
}: {
  article: Record<string, any>;
  lang: string;
}) {
  return (
    <Link className="card" href={`/${lang}/muqaffa/${a.data.slug}`}>
      <img
        className="cover"
        src={String(a.data.cover || "/illustrations/cover-nlp.webp")}
        alt=""
        width={1280}
        height={720}
        loading="lazy"
      />
      <span className="chip" style={{ alignSelf: "start" }}>
        {a.data.category || "معرفة"}
      </span>
      <h3>{a.data.title}</h3>
      <p>{a.data.description}</p>
      <div className="card-bottom">
        <span>
          {a.data.author} · {readingMinutes(String(a.data.body || ""))}{" "}
          {lang === "ar" ? "دقائق" : "min"} · {formatDate(a.createdAt, lang)}
        </span>
        <span>{dictionary(lang).read} ←</span>
      </div>
    </Link>
  );
}
export function EventCard({
  event: original,
  lang,
}: {
  event: Record<string, any>;
  lang: string;
}) {
  const e = {
      id: original.id,
      ...original,
      data: localized(original.data as any, lang),
    },
    d = dictionary(lang);
  return (
    <article className="card event-card">
      <div className="event-poster">
        <span aria-hidden="true">ع</span>
        <b>{String(e.data.start || "").slice(5, 10)}</b>
        <small>{label(e.data.eventType || "conference", lang)} · ◷</small>
      </div>
      <div className="event-date">{formatDate(e.data.start, lang)}</div>
      <div className="chips">
        <span className="chip">
          {label(e.data.eventType || "conference", lang)}
        </span>
        {(!e.data.imported ||
          e.data.online ||
          e.data.city ||
          e.data.country) && (
          <span className="chip">{e.data.online ? d.online : d.inPerson}</span>
        )}
        {e.data.isExample && <span className="chip badge">{d.example}</span>}
      </div>
      <h3>
        <Link href={`/${lang}/okaz/${e.id}`}>
          {formatEventTitle(String(e.data.title), lang)}
        </Link>
      </h3>
      <p>{e.data.description}</p>
      <div className="card-bottom">
        <span>
          {[e.data.city, e.data.country].filter(Boolean).join(" · ") ||
            (e.data.online ? d.online : d.locationUnknown)}
        </span>
      </div>
      {e.data.imported && (
        <a
          className="chip badge source-badge"
          href={e.data.sourceUrl || e.data.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {d.autoImported} ↗
        </a>
      )}
    </article>
  );
}
