import Link from "next/link";
import { HeaderBand } from "@/components/design";
import { ReaderTools } from "@/components/reader-tools";
import { articleHeadings, readingMinutes } from "@/lib/reading";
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
    const related = await publicRecords("article", {
      language: lang,
      exclude: a.id,
      limit: 3,
    });
    const other = lang === "ar" ? "en" : "ar";
    const [pair] = await publicRecords("article", {
      language: other,
      translation: String(a.data.translationOf || a.id),
      limit: 1,
    });
    return (
      <article className="wrap page article-reader">
        <span className="chip">{String(a.data.category)}</span>
        <h1>{String(a.data.title)}</h1>
        <p className="muted">
          {String(a.data.author)} · {formatDate(a.createdAt, lang)}
        </p>
        <p className="muted">
          {readingMinutes(String(a.data.body))}{" "}
          {lang === "ar" ? "دقائق للقراءة" : "min read"}{" "}
          {pair && (
            <Link className="chip" href={`/${other}/muqaffa/${pair.data.slug}`}>
              {other === "en" ? "الإنجليزية" : "العربية"}
            </Link>
          )}
        </p>
        <>
          {a.data.cover ? (
            <img
              src={String(a.data.cover)}
              alt={String(a.data.title)}
              className="reader-cover"
            />
          ) : null}
          <div className="reader-layout">
            <ReaderTools
              lang={lang}
              headings={articleHeadings(String(a.data.body))}
            />
            <div className="reader-body">
              <Markdown text={String(a.data.body)} />
            </div>
          </div>
          <section className="section">
            <h2>{lang === "ar" ? "واصل القراءة" : "Keep reading"}</h2>
            <div className="magazine">
              {related.map((r) => (
                <ArticleCard key={r.id} article={r} lang={lang} />
              ))}
            </div>
          </section>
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
      <HeaderBand
        lang={lang}
        title={d.articles}
        subtitle={d.articlesSubtitle}
        image="muqaffa"
        letter="م"
      />
      <nav className="chips">
        {[...new Set(articles.map((a) => String(a.data.category)))].map((c) => (
          <Link
            className="chip"
            key={c}
            href={`?category=${encodeURIComponent(c)}`}
          >
            {c}
          </Link>
        ))}
        <Link className="chip" href="?">
          {d.all}
        </Link>
      </nav>
      <p className="muted">{dictionary(lang).text20}</p>
      <div className="magazine article-list">
        {articles
          .filter((a) => !p.category || a.data.category === p.category)
          .map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
      </div>
      <Pagination lang={lang} query={p} more={articles.length === 24} />
    </div>
  );
}
