import { db, sql } from "@/db";
import { academies } from "@/db/schema";
import { MiniMap } from "@/components/map-view";
import { Reveal, Rail } from "@/components/motion";
import { Playground } from "@/components/playground";
import { dictionary, localized } from "@/i18n";
import { ArticleCard, EventCard, ItemCard } from "@/components/cards";
import { categories } from "@/i18n";
import { hubSearch, publicRecords } from "@/lib/queries";
import { SOURCE_GROUPS } from "@/lib/sources";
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
            <img
              className="hero-illustration"
              src="/illustrations/hero.webp"
              alt=""
            />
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
          {SOURCE_GROUPS.map((group) => (
            <section className="official-group" key={group.title}>
              <h3>{group.title}</h3>
              <div className="official-links">
                {group.items.map((s) => (
                  <a
                    key={s.href}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="official-name">{s.name} ↗</span>
                    <span className="official-desc">{s.description}</span>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <div className="wrap section">
        <section className="cta" aria-labelledby="cta-title">
          <div className="cta-body">
            <span className="cta-kicker">{dictionary(lang).ctaKicker}</span>
            <h2 id="cta-title">{dictionary(lang).text14}</h2>
            <p>{dictionary(lang).text15}</p>
            <div className="cta-actions">
              <Link className="button cta-primary" href={`/${lang}/submit`}>
                ＋ {d.submit}
              </Link>
              <Link
                className="button cta-secondary"
                href={`/${lang}/submit?tab=hosted`}
              >
                {dictionary(lang).publishService}
              </Link>
            </div>
          </div>
          <div className="cta-art" aria-hidden="true">
            <span className="cta-letter">ن</span>
            <span className="cta-letter-sm cta-letter-a">ض</span>
            <span className="cta-letter-sm cta-letter-b">ع</span>
          </div>
          <ul className="cta-paths">
            {(
              [
                ["١", "submit?tab=external", "ctaPath1Title", "ctaPath1Desc"],
                ["٢", "submit?tab=hosted", "ctaPath2Title", "ctaPath2Desc"],
                ["٣", "submit?tab=model", "ctaPath3Title", "ctaPath3Desc"],
                ["٤", "docs/api", "ctaPath4Title", "ctaPath4Desc"],
              ] as const
            ).map(([n, href, t, desc]) => (
              <li key={href}>
                <Link href={`/${lang}/${href}`}>
                  <span className="cta-path-n" aria-hidden="true">
                    {n}
                  </span>
                  <strong>{dictionary(lang)[t]} ←</strong>
                  <span>{dictionary(lang)[desc]}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="cta-foot">
            <p className="cta-flow">
              <b>{dictionary(lang).ctaFlow}</b> {dictionary(lang).ui35}
            </p>
            <nav className="cta-explore" aria-label={dictionary(lang).ctaExplore}>
              <span>{dictionary(lang).ctaExplore}</span>
              <Link href={`/${lang}/khalil`}>{d.hub}</Link>
              <Link href={`/${lang}/okaz`}>{d.events}</Link>
              <Link href={`/${lang}/duali`}>{d.skills}</Link>
              <Link href={`/${lang}/muqaffa`}>{d.articles}</Link>
              <Link href={`/${lang}/contact`}>{dictionary(lang).contact}</Link>
            </nav>
          </div>
        </section>
      </div>
    </>
  );
}
