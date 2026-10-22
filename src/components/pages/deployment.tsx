import { contentList } from "@/lib/content";
import { notFound, redirect } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  if (!u) redirect(`/${lang}/login`);
  const [r] = await contentList("deployment", { id: path[1], limit: 1 });
  if (!r || (r.owner !== u.id && u.role !== "admin")) notFound();
  return (
    <div className="wrap page narrow">
      <h1>{String(r.data.title)}</h1>
      <div className="panel stack">
        {["queued", "pending_manual", "building", "running", "failed"].map(
          (s) => (
            <p
              key={s}
              style={{
                fontWeight: r.status === s ? 600 : 400,
                color: r.status === s ? "var(--green)" : "var(--muted)",
              }}
            >
              {r.status === s ? "●" : "○"}{" "}
              {s === "pending_manual" ? "بانتظار نشر يدوي / pending_manual" : s}
            </p>
          ),
        )}
        {r.status === "running" && (
          <a className="button" href={String(r.data.url || "")}>
            {d.try}
          </a>
        )}
        <ol>
          {(Array.isArray(r.data.timeline) ? r.data.timeline : []).map(
            (entry: any, index: number) => (
              <li key={index}>
                {entry.status} · {entry.at}
              </li>
            ),
          )}
        </ol>
        <a href="">تحديث الحالة / Refresh</a>
      </div>
    </div>
  );
}
