import { dictionary } from "@/i18n";
import { ArticleCard, EventCard, ItemCard } from "@/components/cards";
import { categories } from "@/i18n";
import { hubSearch, publicRecords } from "@/lib/queries";
import Link from "next/link";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);
  const heading = (title: string, href: string, kicker?: string) => (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {kicker && <p className="muted">{kicker}</p>}
      </div>
      <Link href={`/${lang}/${href}`}>{d.all} ←</Link>
    </div>
  );
  const trending = await hubSearch(),
    articles = await publicRecords("article", { language: lang, limit: 3 }),
    events = await publicRecords("event", {
      from: new Date().toISOString(),
      limit: 3,
    });
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-layout">
            <div>
              <span className="eyebrow">
                <span className="dot" />
                {d.tagline}
              </span>
              <h1>
                {lang === "ar" ? (
                  <>
                    كل ما تحتاجه لبناء
                    <br />
                    <em>تجربتك العربية القادمة.</em>
                  </>
                ) : (
                  <>
                    Build your next
                    <br />
                    <em>Arabic experience.</em>
                  </>
                )}
              </h1>
              <p>{d.intro}</p>
              <form className="searchbox" action={`/${lang}/khalil`}>
                <input aria-label={d.search} name="q" placeholder={d.search} />
                <button>{dictionary(lang).text8}</button>
              </form>
              <div className="hero-links">
                <Link href={`/${lang}/khalil`}>{d.hub} ←</Link>
                <span className="muted">{dictionary(lang).text9}</span>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit" />
              <div className="orbit two" />
              <div className="floating">
                <b>ن</b> {d.text23}
              </div>
              <div className="floating">
                <b>ح</b> {d.text24}
              </div>
              <div className="floating">
                <b>ع</b> {d.text25}
              </div>
              <span className="arabic-glyph">ض</span>
            </div>
          </div>
          <div className="hero-foot">
            <span>{dictionary(lang).text10}</span>
            <span>{dictionary(lang).text11}</span>
            <span>{dictionary(lang).text12}</span>
          </div>
        </div>
      </section>
      <div className="wrap section">
        {heading(d.hub, "khalil", d.hubSubtitle)}
        <div className="cards">
          {trending.items.slice(0, 6).map((i) => (
            <ItemCard key={i.id} item={i} lang={lang} />
          ))}
        </div>
      </div>
      <section className="tinted">
        <div className="wrap section">
          {heading(d.categories, "khalil")}
          <div className="category-grid">
            {categories.map((c, i) => (
              <Link
                key={c[0]}
                className="category"
                href={`/${lang}/khalil?category=${c[0]}`}
              >
                <span>
                  {
                    [
                      "✓",
                      "◌",
                      "⌘",
                      "▧",
                      "♫",
                      "⇄",
                      "ع",
                      "▤",
                      "▦",
                      "◈",
                      "أ",
                      "⌁",
                      "⇤",
                    ][i]
                  }
                </span>
                {c[lang === "ar" ? 1 : 2]}
                <span
                  style={{
                    marginInlineStart: "auto",
                    background: "transparent",
                    fontSize: 13,
                  }}
                >
                  ←
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="wrap section">
        {heading(d.articles, "muqaffa", d.articlesSubtitle)}
        <div className="cards">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
        </div>
      </div>
      <div className="wrap section">
        {heading(d.events, "jahiz", d.eventsSubtitle)}
        <div className="cards">
          {events.map((e) => (
            <EventCard key={e.id} event={e} lang={lang} />
          ))}
        </div>
        {!events.length && (
          <div className="empty">{dictionary(lang).text13}</div>
        )}
      </div>
      <div className="wrap section">
        <div className="official">
          <h2>{d.official}</h2>
          <p>{d.independent}</p>
          <div className="official-links">
            {[
              ["سِوار", "https://siwar.ksaa.gov.sa/"],
              ["فلك", "https://falak.ksaa.gov.sa/"],
              ["بلسم", "https://benchmarks.ksaa.gov.sa/b/balsam"],
              ["مصادر", "https://arbml.github.io/masader/"],
            ].map(([t, h]) => (
              <a key={t} href={h} target="_blank" rel="noopener noreferrer">
                {t} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap section">
        <div className="cta">
          <div>
            <h2>{dictionary(lang).text14}</h2>
            <p>{dictionary(lang).text15}</p>
          </div>
          <Link className="button" href={`/${lang}/submit`}>
            ＋ {d.submit}
          </Link>
        </div>
      </div>
    </>
  );
}
