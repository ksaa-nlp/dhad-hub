import { dictionary } from "@/i18n";
import { ItemCard } from "@/components/cards";
import { categories } from "@/i18n";
import { hubSearch } from "@/lib/queries";
import Link from "next/link";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const result = await hubSearch(p);
  return (
    <div className="wrap page">
      <span className="kicker">{dictionary(lang).text28}</span>
      <h1>{d.hub}</h1><p className="muted">{d.hubSubtitle}</p>
      <p className="muted">{d.intro}</p>
      <form className="filters">
        <input
          name="q"
          defaultValue={p.q}
          placeholder={d.search}
          aria-label={d.search}
        />
        <select name="kind" defaultValue={p.kind}>
          <option value="">{dictionary(lang).text16}</option>
          {["service", "hosted", "model", "dataset", "tool"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select name="category" defaultValue={p.category}>
          <option value="">{d.category}</option>
          {categories.map((c) => (
            <option value={c[0]} key={c[0]}>
              {c[lang === "ar" ? 1 : 2]}
            </option>
          ))}
        </select>
        <select name="sort" defaultValue={p.sort}>
          <option value="trending">
            {dictionary(lang).text17}
          </option>
          <option value="liked">{dictionary(lang).ui26}</option>
          <option value="newest">{dictionary(lang).ui27}</option>
          <option value="updated">{dictionary(lang).ui28}</option>
        </select>
        <div className="row">
          <input
            name="task"
            defaultValue={p.task}
            placeholder={dictionary(lang).ui25}
            aria-label="Task"
          />
          <input
            name="license"
            defaultValue={p.license}
            placeholder={d.license}
            aria-label={d.license}
          />
          <select name="dialect" defaultValue={p.dialect}>
            <option value="">{dictionary(lang).ui29}</option>
            {["MSA", "Gulf", "Levantine", "Egyptian", "Maghrebi", "Iraqi"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
          <select name="badge" defaultValue={p.badge}>
            <option value="">{dictionary(lang).ui30}</option>
            {["عربي أولًا", "يدعم اللهجات", "مراجَع"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button>{dictionary(lang).text18}</button>
        </div>
      </form>
      <div className="cards">
        {result.items.map((i) => (
          <ItemCard key={i.id} item={i} lang={lang} />
        ))}
      </div>
      {!result.items.length && <div className="empty">{d.empty}</div>}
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
  );
}
