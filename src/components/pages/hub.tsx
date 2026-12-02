import { HeaderBand } from "@/components/design";
import { Rail } from "@/components/motion";
import { dictionary } from "@/i18n";
import { ItemCard } from "@/components/cards";
import { categories, label } from "@/i18n";
import { hubSearch } from "@/lib/queries";
import Link from "next/link";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const result = await hubSearch(p);
  const featured = await hubSearch({ featured: "true" });
  const categoryRows = await Promise.all(
    ["diacritization", "morphology"].map(async (category) => ({
      category,
      result: await hubSearch({ category }),
    })),
  );
  return (
    <div className="wrap page">
      <HeaderBand
        title={d.hub}
        subtitle={d.hubSubtitle}
        image="khalil"
        letter="خ"
      />
      <div className="catalog">
        <aside className="filter-sidebar">
          <form className="filters">
            <input
              name="q"
              defaultValue={p.q}
              placeholder={d.search}
              aria-label={d.search}
            />
            <select name="kind" defaultValue={p.kind} aria-label={d.category}>
              <option value="">{dictionary(lang).text16}</option>
              {["service", "hosted", "model", "dataset", "tool"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              name="category"
              defaultValue={p.category}
              aria-label={d.category}
            >
              <option value="">{d.category}</option>
              {categories.map((c) => (
                <option value={c[0]} key={c[0]}>
                  {c[lang === "ar" ? 1 : 2]}
                </option>
              ))}
            </select>
            <select
              name="dialect"
              defaultValue={p.dialect}
              aria-label={dictionary(lang).ui29}
            >
              <option value="">{dictionary(lang).ui29}</option>
              {[
                "MSA",
                "Gulf",
                "Levantine",
                "Egyptian",
                "Maghrebi",
                "Iraqi",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input
              name="license"
              defaultValue={p.license}
              placeholder={d.license}
              aria-label={d.license}
            />
            <select
              name="badge"
              defaultValue={p.badge}
              aria-label={dictionary(lang).ui30}
            >
              <option value="">{dictionary(lang).ui30}</option>
              {["عربي أولًا", "يدعم اللهجات", "مراجَع"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              name="sort"
              defaultValue={p.sort || "trending"}
              aria-label={lang === "ar" ? "الترتيب" : "Sort"}
            >
              <option value="trending">{dictionary(lang).text17}</option>
              <option value="liked">{dictionary(lang).ui26}</option>
              <option value="newest">{dictionary(lang).ui27}</option>
              <option value="updated">{dictionary(lang).ui28}</option>
            </select>
            <button>{dictionary(lang).text18}</button>
          </form>
        </aside>
        <div>
          <nav className="filter-chips chips">
            {["", "model", "tool", "service", "dataset"].map((kind) => (
              <Link
                className={`chip ${p.kind === kind ? "selected" : ""}`}
                href={`?kind=${kind}`}
                key={kind}
              >
                {kind ? label(kind, lang) : d.all}
              </Link>
            ))}
            {categories.slice(0, 5).map((c) => (
              <Link className="chip" key={c[0]} href={`?category=${c[0]}`}>
                {c[lang === "ar" ? 1 : 2]}
              </Link>
            ))}
            {[
              ["dialect", "MSA", lang === "ar" ? "الفصحى" : "MSA"],
              ["dialect", "Egyptian", lang === "ar" ? "المصرية" : "Egyptian"],
              ["badge", "عربي أولًا", label("عربي أولًا", lang)],
              ["badge", "مراجَع", label("مراجَع", lang)],
            ].map(([key, value, title]) => (
              <Link
                className="chip"
                href={`?${key}=${encodeURIComponent(value)}`}
                key={key + value}
              >
                {title}
              </Link>
            ))}
          </nav>
          <nav
            className="sort-segments"
            aria-label={lang === "ar" ? "الترتيب" : "Sort"}
          >
            {[
              ["trending", d.text17],
              ["liked", d.ui26],
              ["newest", d.ui27],
              ["updated", d.ui28],
            ].map(([value, title]) => (
              <Link
                className={(p.sort || "trending") === value ? "active" : ""}
                key={value}
                href={`?${new URLSearchParams({ ...p, sort: value } as Record<string, string>)}`}
              >
                {title}
              </Link>
            ))}
          </nav>
          {!Object.values(p).some(Boolean) && featured.items.length > 0 && (
            <section className="section featured-directory">
              <span className="eyebrow">
                {lang === "ar" ? "اختيارات المحررين" : "Editor selections"}
              </span>
              <div className="cards results-media">
                {featured.items.map((i) => (
                  <ItemCard key={i.id} item={i} lang={lang} />
                ))}
              </div>
            </section>
          )}
          <div className="cards results-media">
            {result.items.map((i) => (
              <ItemCard key={i.id} item={i} lang={lang} />
            ))}
          </div>
          {!result.items.length && <div className="empty">{d.empty}</div>}
          {!p.q && (
            <section className="section">
              <h2>
                {lang === "ar" ? "استكشف حسب التخصص" : "Explore by discipline"}
              </h2>
              <Rail label={d.category}>
                {categories.map((c) => (
                  <Link
                    className="category category-editorial"
                    key={c[0]}
                    href={`?category=${c[0]}`}
                  >
                    <span>ع</span>
                    <h3>{c[lang === "ar" ? 1 : 2]}</h3>
                    <small>←</small>
                  </Link>
                ))}
              </Rail>
            </section>
          )}
          {!Object.values(p).some(Boolean) &&
            categoryRows.map(
              ({ category, result }) =>
                result.items.length > 0 && (
                  <section className="section" key={category}>
                    <h2>
                      {
                        categories.find((c) => c[0] === category)?.[
                          lang === "ar" ? 1 : 2
                        ]
                      }
                    </h2>
                    <Rail label={category}>
                      {result.items.map((i) => (
                        <ItemCard item={i} lang={lang} key={i.id} />
                      ))}
                    </Rail>
                  </section>
                ),
            )}
          <div className="pagination">
            {result.page > 1 && (
              <Link
                href={`?${new URLSearchParams({ ...p, page: String(result.page - 1) } as Record<string, string>)}`}
              >
                ←
              </Link>
            )}
            <span>{result.page}</span>
            {result.more && (
              <Link
                href={`?${new URLSearchParams({ ...p, page: String(result.page + 1) } as Record<string, string>)}`}
              >
                →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
