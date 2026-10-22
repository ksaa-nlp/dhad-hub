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
      <span className="kicker">EXPLORE THE ECOSYSTEM</span>
      <h1>{d.hub}</h1>
      <p className="muted">{d.intro}</p>
      <form className="filters">
        <input
          name="q"
          defaultValue={p.q}
          placeholder={d.search}
          aria-label={d.search}
        />
        <select name="kind" defaultValue={p.kind}>
          <option value="">{lang === "ar" ? "كل الأنواع" : "All types"}</option>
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
            {lang === "ar" ? "الرائج" : "Trending"}
          </option>
          <option value="liked">Most liked / الأكثر إعجابًا</option>
          <option value="newest">Newest / الأحدث</option>
          <option value="updated">Updated / آخر تحديث</option>
        </select>
        <div className="row">
          <input
            name="task"
            defaultValue={p.task}
            placeholder="Task / المهمة"
            aria-label="Task"
          />
          <input
            name="license"
            defaultValue={p.license}
            placeholder={d.license}
            aria-label={d.license}
          />
          <select name="dialect" defaultValue={p.dialect}>
            <option value="">اللهجة / Dialect</option>
            {["MSA", "Gulf", "Levantine", "Egyptian", "Maghrebi", "Iraqi"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
          <select name="badge" defaultValue={p.badge}>
            <option value="">الشارة / Badge</option>
            {["عربي أولًا", "يدعم اللهجات", "مراجَع"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button>{lang === "ar" ? "تصفية" : "Filter"}</button>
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
