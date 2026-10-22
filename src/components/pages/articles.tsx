import { dictionary } from "@/i18n";
import { formatDate } from "@/i18n";
import { ArticleCard } from "@/components/cards";
import { Markdown } from "@/components/markdown";
import { Pagination } from "@/components/pagination";
import { publicRecords } from "@/lib/queries";
import { jsonLd } from "@/lib/utils";
import { notFound } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const articles = await publicRecords("article", {
    language: lang,
    slug: path[1] ? decodeURIComponent(path[1]) : undefined,
    page: p.page,
  });
  if (path[1]) {
    const a = articles[0];
    if (!a) notFound();
    return (
      <article className="wrap page narrow">
        <span className="chip">{String(a.data.category)}</span>
        <h1>{String(a.data.title)}</h1>
        <p className="muted">
          {String(a.data.author)} · {formatDate(a.createdAt, lang)}
        </p>
        <>
          {a.data.cover && /^https?:\/\//.test(String(a.data.cover)) ? (
            <img
              src={String(a.data.cover)}
              alt={String(a.data.title)}
              style={{ width: "100%", borderRadius: 12 }}
            />
          ) : null}
          <Markdown text={String(a.data.body)} />
        </>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: a.data.title,
              description: a.data.description,
              author: { "@type": "Organization", name: a.data.author },
              datePublished: a.createdAt.toISOString(),
            }),
          }}
        />
      </article>
    );
  }
  return (
    <div className="wrap page">
      <h1>{d.articles}</h1><p className="muted">{d.articlesSubtitle}</p>
      <p className="muted">
        {dictionary(lang).text20}
      </p>
      <div className="cards">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} lang={lang} />
        ))}
      </div>
      <Pagination lang={lang} query={p} more={articles.length === 24} />
    </div>
  );
}
