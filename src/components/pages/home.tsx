import { db, sql } from "@/db";
import { academies } from "@/db/schema";
import { logoFor } from "@/lib/academy-logos";
import { MiniMap } from "@/components/map-view";
import { Reveal, Rail, HeroDrift } from "@/components/motion";
import { Playground } from "@/components/playground";
import { dictionary, formatEventTitle, localized } from "@/i18n";
import { ArticleCard, EventCard, ItemCard } from "@/components/cards";
import { categories } from "@/i18n";
import { hubSearch, publicRecords } from "@/lib/queries";
import { SOURCE_GROUPS } from "@/lib/sources";
import Link from "next/link";
import { context, type RouteProps } from "./shared";
import { isSaudi } from "@/lib/academies";
import { HeroSlider } from "@/components/hero-slider";
import { HeroPromoSlide } from "@/components/hero-promo-slide";
import { promoSlides } from "@/lib/hero-slides";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);
  const go = lang === "ar" ? "←" : "→";
  const heading = (title: string, href: string, kicker?: string) => (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {kicker && <p className="muted">{kicker}</p>}
      </div>
      <Link href={`/${lang}/${href}`}>
        {d.all} {go}
      </Link>
    </div>
  );
  const trending = await hubSearch(),
    articles = await publicRecords("article", { language: lang, limit: 5 }),
    events = await publicRecords("event", {
      from: new Date().toISOString(),
      limit: 5,
    });
  const [counts] =
    await sql`select (select count(*)::int from items where status='published') tools, (select count(*)::int from academies) academies`;
  const academyRows = await db.select().from(academies);
  return (
    <>
      <Reveal />
      <HeroDrift />
      <section className="hero">
        <HeroSlider lang={lang}>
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
                      تجربتك <span className="mark">العربية</span> القادمة.
                    </>
                  ) : (
                    <>
                      Build your next
                      <br />
                      <span className="mark">Arabic</span> experience.
                    </>
                  )}
                </h1>
                <p>{d.intro}</p>
                <form className="searchbox" action={`/${lang}/khalil`}>
                  <input
                    aria-label={d.search}
                    name="q"
                    placeholder={d.search}
                  />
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
                  <Link className="button ghost" href={`/${lang}/khalil`}>
                    {d.hub} {go}
                  </Link>
                  <span className="muted">{dictionary(lang).text9}</span>
                </div>
              </div>
              <div className="hero-calligraphy" aria-hidden="true">
                <img
                  className="mark-ink"
                  src="/brand/dhad-mark-ink.png"
                  alt=""
                  width={486}
                  height={322}
                />
                <img
                  className="mark-light"
                  src="/brand/dhad-mark-light.png"
                  alt=""
                  width={486}
                  height={322}
                />
              </div>
            </div>
            <div className="hero-meter">
              <p>
                <strong>{counts.tools}</strong>
                <span>{lang === "ar" ? "أداة ونموذج" : "tools & models"}</span>
              </p>
              <p>
                <strong>{counts.academies}</strong>
                <span>
                  {lang === "ar" ? "هيئة لغوية" : "language institutions"}
                </span>
              </p>
              <p className="hero-meter-notes">
                <span>{dictionary(lang).text10}</span>
                <span>{dictionary(lang).text11}</span>
                <span>{dictionary(lang).text12}</span>
              </p>
            </div>
          </div>
          {promoSlides.map((slide) => (
            <HeroPromoSlide key={slide.id} slide={slide} lang={lang} />
          ))}
        </HeroSlider>
      </section>
      <section className="wrap section live-strip">
        <div className="live-col">
          <h2>{lang === "ar" ? "الأكثر رواجًا" : "Trending"}</h2>
          {trending.items.slice(0, 5).map((item) => {
            const row = item as Record<string, string>;
            return (
              <Link
                className="live-row"
                key={row.id}
                href={`/${lang}/khalil/${row.owner}/${row.slug}`}
              >
                <b dir="auto">{String(row.title).split("/").pop()}</b>
                <small dir="ltr">{row.owner}</small>
              </Link>
            );
          })}
          <Link href={`/${lang}/khalil`}>
            {d.all} {go}
          </Link>
        </div>
        <div className="live-col">
          <h2>{lang === "ar" ? "فعاليات قادمة" : "Upcoming events"}</h2>
          {events.map((event) => (
            <Link
              className="live-row"
              key={event.id}
              href={`/${lang}/okaz/${event.id}`}
            >
              <b>
                {formatEventTitle(
                  String(localized(event.data as any, lang).title),
                  lang,
                )}
              </b>
              <small>{String(event.data.start).slice(0, 10)}</small>
            </Link>
          ))}
          <Link href={`/${lang}/okaz`}>
            {d.all} {go}
          </Link>
        </div>
        <div className="live-col">
          <h2>{lang === "ar" ? "أحدث المقالات" : "Latest articles"}</h2>
          {articles.map((article) => (
            <Link
              className="live-row"
              key={article.id}
              href={`/${lang}/muqaffa/${article.data.slug}`}
            >
              <b>{String(article.data.title)}</b>
            </Link>
          ))}
          <Link href={`/${lang}/muqaffa`}>
            {d.all} {go}
          </Link>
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
                  formatEventTitle(
                    String(localized(events[0].data as any, lang).title),
                    lang,
                  )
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
            <Link
              className="bento-door plate"
              href={`/${lang}/${route}`}
              key={route}
            >
              <img
                src={`/illustrations/${route}.webp`}
                alt=""
                width={1280}
                height={720}
              />
              <div>
                {lang === "en" ? (
                  <span className="eyebrow">{route.toUpperCase()}</span>
                ) : null}
                <h2>{title}</h2>
                <p>{subtitle}</p>
                <small>
                  {preview} {go}
                </small>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="wrap section">
        {heading(d.hub, "khalil", d.hubSubtitle)}
        <div className="home-tools-grid">
          {trending.items.slice(0, 6).map((i) => (
            <ItemCard key={i.id} item={i} lang={lang} />
          ))}
        </div>
      </div>
      <section className="wrap section">
        <h2>{lang === "ar" ? "هيئات اللغة" : "Language institutions"}</h2>
        <div className="academy-strip">
          {academyRows.map((academy) => {
            const logo = logoFor(academy.slug);
            if (!logo) return null;
            return (
              <Link
                key={academy.slug}
                href={`/${lang}/okaz/academies/${academy.slug}`}
              >
                <img
                  src={logo.src}
                  alt={lang === "ar" ? academy.nameAr : academy.nameEn}
                  width={140}
                  height={48}
                />
              </Link>
            );
          })}
        </div>
      </section>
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
                <span className="category-go">{go}</span>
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
      <section className="band">
        <div className="wrap section">
          {heading(d.events, "okaz", d.eventsSubtitle)}
          {events.length ? (
            <Rail label={d.events}>
              {events.map((e) => (
                <EventCard key={e.id} event={e} lang={lang} />
              ))}
            </Rail>
          ) : (
            <div className="empty">{dictionary(lang).text13}</div>
          )}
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
                {d.events} {go}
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
                country: lang === "ar" ? a.country : a.countryEn,
                saudi: isSaudi(a.countryEn),
                logo: logoFor(a.slug)?.src,
                href: `/${lang}/okaz/academies/${a.slug}`,
                description: "",
              }))}
            />
          </div>
        </div>
      </section>
      <section className="wrap section skill-home">
        <div>
          <span className="eyebrow">أ ب ج</span>
          <h2>{d.skills}</h2>
          <p>{d.skillsSubtitle}</p>
          <Link className="pill-link" href={`/${lang}/duali`}>
            {d.all} {go}
          </Link>
        </div>
        <Playground
          lang={lang}
          configured={!!(process.env.HF_TOKEN || process.env.OPENAI_API_KEY)}
          signedIn={!!u}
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
                    <span className="official-name">{s.name}</span>
                    <span className="official-desc">{s.description}</span>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <div className="wrap section">
        <section className="cta">
          <div className="cta-body">
            <h2>{dictionary(lang).text14}</h2>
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
        </section>
      </div>
    </>
  );
}
