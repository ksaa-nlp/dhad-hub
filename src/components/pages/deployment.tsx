import { HeaderBand } from "@/components/design";
import { formatDate, label } from "@/i18n";
import { contentList } from "@/lib/content";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, d, u } = await context(props);
  if (!u) redirect(`/${lang}/login`);
  const [r] = await contentList("deployment", { id: path[1], limit: 1 });
  if (!r || (r.owner !== u.id && u.role !== "admin")) notFound();
  const steps = ["queued", "pending_manual", "building", "running"];
  if (r.status === "failed") steps.push("failed");
  const details = [
    [d.sourceType, label(r.data.source, lang)],
    [d.repo, r.data.repo || r.data.image],
    [d.branch, r.data.branch],
    [d.port, r.data.port],
    [d.provider, label(r.data.provider, lang)],
    [d.requestedAt, formatDate(r.createdAt, lang, true)],
  ];
  return (
    <div className="wrap page">
      <HeaderBand
        lang={lang}
        title={String(
          lang === "en" ? r.data.titleEn || r.data.title : r.data.title,
        )}
        subtitle={d.hosting}
        image="khalil"
        letter="ن"
      />
      <div className="detail-grid">
        <section className="panel">
          <h2>{label(r.status, lang)}</h2>
          {r.status === "pending_manual" && (
            <p className="notice">{d.manualExplanation}</p>
          )}
          <ol className="deployment-timeline">
            {steps.map((s) => {
              const entry = r.data.timeline.find((t: any) => t.status === s);
              return (
                <li
                  key={s}
                  className={
                    r.status === s ? "current" : entry ? "complete" : ""
                  }
                  aria-current={r.status === s ? "step" : undefined}
                >
                  <span className="timeline-dot" />
                  <div>
                    <strong>{label(s, lang)}</strong>
                    {entry && (
                      <p className="muted">
                        {formatDate(entry.at, lang, true)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {r.status === "running" && r.data.url && (
            <a className="button" href={r.data.url} rel="noopener noreferrer">
              {d.try} ↗
            </a>
          )}
          <Link
            className="button secondary"
            href={`/${lang}/deployments/${r.id}`}
          >
            {d.refresh}
          </Link>
        </section>
        <aside className="panel stack">
          <h2>{d.deploymentDetails}</h2>
          <dl className="metadata">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd dir="auto">{String(v ?? "—")}</dd>
              </div>
            ))}
          </dl>
          {r.owner === u.id && (
            <Link href={`/${lang}/khalil/${r.data.itemOwner}/${r.data.slug}`}>
              {d.backItem} ←
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
