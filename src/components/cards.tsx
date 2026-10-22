import Link from "next/link";
import { dictionary, categories } from "@/i18n";
export function ItemCard({
  item: i,
  lang,
}: {
  item: Record<string, any>;
  lang: string;
}) {
  const d = dictionary(lang),
    category = categories.find((c) => c[0] === i.category);
  return (
    <Link className="card" href={`/${lang}/hub/${i.owner}/${i.slug}`}>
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
          <h3 dir="auto">{i.title}</h3>
          <div className="owner" dir="ltr">
            {i.owner}
          </div>
        </div>
      </div>
      <p dir="auto">{i.description}</p>
      <div className="chips">
        <span className="chip">
          {i.kind === "model"
            ? "Model"
            : category?.[lang === "ar" ? 1 : 2] || i.category}
        </span>
        {(i.badges || []).map((b: string) => (
          <span className="chip badge" key={b}>
            {b}
          </span>
        ))}
        <span className="chip">{i.license}</span>
      </div>
      <div className="card-bottom">
        <span>{i.kind === "model" ? "Hugging Face" : "↗ " + d.try}</span>
        <span>♡ {i.like_count || 0}</span>
      </div>
    </Link>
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
    <Link className="card" href={`/${lang}/articles/${a.data.slug}`}>
      <span className="chip" style={{ alignSelf: "start" }}>
        {a.data.category || "معرفة"}
      </span>
      <h3>{a.data.title}</h3>
      <p>{a.data.description}</p>
      <div className="card-bottom">
        <span>{a.data.author}</span>
        <span>{dictionary(lang).read} ←</span>
      </div>
    </Link>
  );
}
export function EventCard({
  event: e,
  lang,
}: {
  event: Record<string, any>;
  lang: string;
}) {
  return (
    <Link className="card" href={`/${lang}/events/${e.id}`}>
      <div className="kicker">
        {new Date(e.data.start).toLocaleDateString(lang, {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })}
      </div>
      <h3>{e.data.title}</h3>
      <p>{e.data.description}</p>
      <div className="chips">
        {e.data.imported && (
          <span className="chip badge">
            {lang === "ar" ? "مستورد تلقائيًا" : "Imported"}
          </span>
        )}
        {e.data.isExample && (
          <span className="chip">مثال توضيحي / Example</span>
        )}
      </div>
      <div className="card-bottom">
        {e.data.online ? "Online / عن بُعد" : e.data.city}
      </div>
    </Link>
  );
}
