import { modelIdentity } from "@/lib/artwork";
import { readingMinutes } from "@/lib/reading";
import { Artwork } from "./design";
import { displayOwner, isCuratedListing } from "@/lib/attribution";
import Link from "next/link";
import { dictionary, categories, formatDate, label, localized } from "@/i18n";
export function ItemCard({
  item: original,
  lang,
}: {
  item: Record<string, any>;
  lang: string;
}) {
  const i = localized(original as any, lang);
  const d = dictionary(lang),
    category = categories.find((c) => c[0] === i.category);
  return (
    <article className="card item-media">
      <Link href={`/${lang}/khalil/${i.owner}/${i.slug}`}>
        <Artwork
          title={i.title}
          category={i.category}
          owner={displayOwner(i)}
          model={i.kind === "model"}
        />
      </Link>
      <Link href={`/${lang}/khalil/${i.owner}/${i.slug}`}>
        <div className="card-top">
          <span className="item-icon">
            {i.metadata?.logoUrl &&
            /^https?:\/\//.test(String(i.metadata.logoUrl)) ? (
              <img
                src={String(i.metadata.logoUrl)}
                alt=""
                width={34}
                height={34}
                loading="lazy"
                referrerPolicy="no-referrer"
                style={{ objectFit: "contain" }}
              />
            ) : i.kind === "model" ? (
              "◈"
            ) : i.kind === "hosted" ? (
              "↗"
            ) : (
              i.title.slice(0, 1)
            )}
          </span>
          <div>
            <h3 dir="auto" translate={i.kind === "model" ? "no" : undefined}>
              {i.kind === "model" ? modelIdentity(i.title).display : i.title}
            </h3>
            {i.kind === "model" && (
              <div className="repo-id" dir="ltr" translate="no">
                {i.title.includes("/") ? i.title : `${i.owner}/${i.title}`}
              </div>
            )}
            {displayOwner(i) && (
              <div
                className="owner"
                dir="auto"
                translate={isCuratedListing(i) ? undefined : "no"}
              >
                {displayOwner(i)}
              </div>
            )}
          </div>
        </div>
        <p dir="auto">{i.description}</p>
        <div className="chips">
          <span className="chip badge">{label(i.kind, lang)}</span>
          <span className="chip">
            {i.kind === "model"
              ? category?.[lang === "ar" ? 1 : 2] || d.model
              : category?.[lang === "ar" ? 1 : 2] || i.category}
          </span>
          {(i.badges || []).map((b: string) => (
            <span className="chip badge" key={label(b, lang)}>
              {label(b, lang)}
            </span>
          ))}
          <span className="chip">{label(i.license, lang)}</span>
        </div>
      </Link>
      <details className="hover-preview">
        <summary>{lang === "ar" ? "معاينة الأداة" : "Preview details"}</summary>
        <div>
          <p>{i.description}</p>
          <div className="chips">
            {(i.tags || []).slice(0, 5).map((t: string) => (
              <span className="chip" key={t} translate="no">
                {t}
              </span>
            ))}
          </div>
          <p>
            {d.license}: {label(i.license, lang)}
          </p>
          <a
            className="button small"
            href={i.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {d.originalSource} ↗
          </a>{" "}
          <Link href={`/${lang}/khalil/${i.owner}/${i.slug}`}>{d.try} ←</Link>
        </div>
      </details>
      <div className="card-bottom">
        <span>{i.kind === "model" ? d.model : "↗ " + d.try}</span>
        <span>♡ {i.like_count || 0}</span>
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
        <Link href={`/${lang}/okaz/${e.id}`}>{e.data.title}</Link>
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
