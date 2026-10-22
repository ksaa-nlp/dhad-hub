import { db, sql } from "@/db";
import { academies } from "@/db/schema";
import { MiniMap } from "@/components/map-view";
import { Reveal, Rail } from "@/components/motion";
import { Playground } from "@/components/playground";
import { dictionary, localized } from "@/i18n";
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
  const [counts] =
    await sql`select (select count(*)::int from items where status='published') tools, (select count(*)::int from academies) academies`;
  const academyRows = await db.select().from(academies);
  return (
    <>
      <Reveal />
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
              <div className="chips hero-quick">
                {categories.slice(0, 4).map((c) => (
                  <Link
                    className="chip"
                    key={c[0]}
                    href={`/${lang}/khalil?category=${c[0]}`}
                  >
                    {c[lang === "ar" ? 1 : 2]}
                  </Link>
                ))}
              </div>
              <div className="hero-links">
                <Link href={`/${lang}/khalil`}>{d.hub} ←</Link>
                <span className="muted">{dictionary(lang).text9}</span>
              </div>
            </div>
            <picture className="hero-figure">
              <source
                media="(max-width: 700px)"
                type="image/avif"
                srcSet="/illustrations/hero-manuscript-sm.avif"
              />
              <source
                media="(max-width: 700px)"
                type="image/webp"
                srcSet="/illustrations/hero-manuscript-sm.webp"
              />
              <source type="image/avif" srcSet="/illustrations/hero-manuscript.avif" />
              <source type="image/webp" srcSet="/illustrations/hero-manuscript.webp" />
              <img
                className="hero-illustration"
                src="/illustrations/hero-manuscript.jpg"
                width={1152}
                height={864}
                alt={
                  lang === "ar"
                    ? "لوحة مفردات خطية عربية مخطوطة بخطي الثلث والنسخ"
                    : "Manuscript sheet of Arabic letters in thuluth and naskh"
                }
                fetchPriority="high"
              />
            </picture>
          </div>
          <div className="hero-foot">
            <b>
              {counts.tools} {lang === "ar" ? "أداة ونموذج" : "tools & models"}
            </b>
            <b>
              {counts.academies}{" "}
              {lang === "ar" ? "هيئة لغوية" : "language institutions"}
            </b>
            <span>{dictionary(lang).text10}</span>
            <span>{dictionary(lang).text11}</span>
            <span>{dictionary(lang).text12}</span>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="section-heading">
          <h2>
            {lang === "ar"
              ? "أربعة أبواب. أفق واحد."
              : "Four doors. One horizon."}
          </h2>
          <span className="muted">
            {lang === "ar" ? "العربية أولًا" : "Arabic first"}
          </span>
        </div>
        <div className="bento">
          {[
            [
              "khalil",
              d.hub,
              d.hubSubtitle,
              `${trending.items.length} ${lang === "ar" ? "أداة ونموذج في هذه المجموعة" : "tools and models in this collection"}`,
            ],
            [
              "okaz",
              d.events,
              d.eventsSubtitle,
              events[0]
                ? String(events[0].data.start).slice(0, 10) +
                  " · " +
                  String(localized(events[0].data as any, lang).title)
                : d.empty,
            ],
            [
              "duali",
              d.skills,
              d.skillsSubtitle,
              lang === "ar"
                ? "جرّب تلخيص نص عربي"
                : "Try summarizing Arabic text",
            ],
            [
              "muqaffa",
              d.articles,
              d.articlesSubtitle,
              articles[0] ? String(articles[0].data.title) : d.empty,
            ],
          ].map(([route, title, subtitle, preview]) => (
            <Link className="bento-door" href={`/${lang}/${route}`} key={route}>
              <img src={`/illustrations/${route}.webp`} alt="" />
              <div>
                <span className="eyebrow">{route.toUpperCase()}</span>
                <h2>{title}</h2>
                <p>{subtitle}</p>
                <small>{preview} ←</small>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="wrap section">
        {heading(d.hub, "khalil", d.hubSubtitle)}
        <div className="home-featured-tools">
          {trending.items[0] && (
            <ItemCard item={trending.items[0]} lang={lang} />
          )}
          <Rail label={d.hub}>
            {trending.items.slice(1, 7).map((i) => (
              <ItemCard key={i.id} item={i} lang={lang} />
            ))}
          </Rail>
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
        <div className="magazine">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
        </div>
      </div>
      <div className="wrap section">
        {heading(d.events, "okaz", d.eventsSubtitle)}
        <Rail label={d.events}>
          {events.map((e) => (
            <EventCard key={e.id} event={e} lang={lang} />
          ))}
        </Rail>
        <div className="home-map-teaser">
          <div>
            <h3>
              {lang === "ar" ? "العربية على الخريطة" : "Arabic on the map"}
            </h3>
            <p className="muted">
              {lang === "ar"
                ? "استكشف المجامع والهيئات اللغوية في العالم العربي."
                : "Explore language academies across the Arab world."}
            </p>
            <Link className="button secondary" href={`/${lang}/okaz`}>
              {d.events} ←
            </Link>
          </div>
          <MiniMap
            entries={academyRows.map((a) => ({
              id: a.slug,
              title: lang === "ar" ? a.nameAr : a.nameEn,
              city: lang === "ar" ? a.city : a.cityEn,
              type: a.type,
              lat: a.lat,
              lng: a.lng,
              verified: a.coordVerified,
              href: `/${lang}/okaz/academies/${a.slug}`,
              description: "",
            }))}
          />
        </div>
        {!events.length && (
          <div className="empty">{dictionary(lang).text13}</div>
        )}
      </div>
      <section className="wrap section skill-home">
        <div>
          <span className="eyebrow">أ ب ج</span>
          <h2>{d.skills}</h2>
          <p>{d.skillsSubtitle}</p>
          <Link href={`/${lang}/duali`}>{d.all} ←</Link>
        </div>
        <Playground
          lang={lang}
          configured={!!(process.env.HF_TOKEN || process.env.OPENAI_API_KEY)}
        />
      </section>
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
