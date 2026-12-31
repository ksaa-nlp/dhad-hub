import { dictionary } from "@/i18n";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { SecretCreate } from "./secret-create";
import { ResetLink } from "./reset-link";
import { notFound } from "next/navigation";
import { contentList, offsetFor } from "@/lib/content";
import { db, sql } from "@/db";
import { users, items } from "@/db/schema";
import { adminAction } from "@/app/actions";
const Input = ({
  name,
  value = "",
  type = "text",
}: {
  name: string;
  value?: unknown;
  type?: string;
}) => (
  <label>
    {name}
    {type === "datetime-local" ? " (UTC)" : ""}
    <input name={name} defaultValue={String(value || "")} type={type} />
  </label>
);
export async function Admin({
  lang,
  tab,
  query,
}: {
  lang: string;
  tab: string;
  query: Record<string, string | undefined>;
}) {
  if (
    ![
      "dashboard",
      "users",
      "items",
      "reports",
      "deployments",
      "invites",
      "events",
      "sources",
      "articles",
    ].includes(tab)
  )
    notFound();
  const offset = offsetFor(query.page);
  const allUsers =
    tab === "users"
      ? await db.select().from(users).limit(24).offset(offset)
      : [];
  const allItems =
    tab === "items"
      ? await db
          .select()
          .from(items)
          .where(query.status ? eq(items.status, query.status) : undefined)
          .orderBy(desc(items.createdAt))
          .limit(24)
          .offset(offset)
      : [];
  const [counts] = await sql`select
      (select count(*) from users)::int users,
      (select count(*) from items)::int items,
      (select count(*) from items where status='pending_review')::int pending,
      (select count(*) from deployments where status='pending_manual')::int manual`;
  const type = (
    {
      events: "event",
      sources: "event_source",
      articles: "article",
      reports: "report",
      deployments: "deployment",
      invites: "invite",
    } as Record<string, string>
  )[tab];
  const list = await contentList(type, { page: query.page });
  const articleOptions = ["articles", "events", "sources"].includes(tab)
    ? await contentList("article", { limit: 1000 })
    : [];
  return (
    <div className="wrap page">
      <h1>{dictionary(lang).ui10}</h1>
      <div className="tabs">
        {[
          "dashboard",
          "users",
          "items",
          "reports",
          "deployments",
          "invites",
          "events",
          "sources",
          "articles",
        ].map((t) => (
          <Link key={t} href={`/${lang}/admin/${t}`}>
            {({ events: dictionary(lang).events, articles: dictionary(lang).articles, items: dictionary(lang).hub } as Record<string,string>)[t] || t}
          </Link>
        ))}
      </div>
      {tab === "dashboard" && (
        <div className="stat-grid">
          {[
            ["Users", counts.users],
            ["Items", counts.items],
            ["Pending review", counts.pending],
            ["Manual deployments", counts.manual],
          ].map(([label, n]) => (
            <div className="panel" key={label}>
              <strong>{n}</strong>
              {label}
            </div>
          ))}
        </div>
      )}
      {tab === "users" &&
        allUsers.map((u) => (
          <div key={u.id} className="panel stack admin-row">
          <form action={adminAction} className="stack">
            <input type="hidden" name="action" value="user" />
            <input type="hidden" name="id" value={u.id} />
            <strong>
              {u.username} · {u.email}
            </strong>
            <label>
              Role
              <select name="role" defaultValue={u.role}>
                <option>user</option>
                <option>admin</option>
              </select>
            </label>
            <label>
              <input
                name="disabled"
                type="checkbox"
                defaultChecked={u.disabled}
              />
              Disabled
            </label>
            <button>{dictionary(lang).ui11}</button>
          </form>
          {!u.disabled && <ResetLink userId={u.id} lang={lang} />}
          </div>
        ))}
      {tab === "items" &&
        allItems.map((i) => (
          <details className="panel admin-row" key={i.id}>
            <summary>
              {i.title} · {i.status}
            </summary>
            <p>{i.description}</p>
            <a href={i.url}>{i.url}</a>
            <form action={adminAction} className="stack">
              <input type="hidden" name="action" value="item" />
              <input type="hidden" name="id" value={i.id} />
              <label>
                Status
                <select name="status" defaultValue={i.status}>
                  {["pending_review", "published", "rejected", "hidden"].map(
                    (s) => (
                      <option key={s}>{s}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                <input
                  name="featured"
                  type="checkbox"
                  defaultChecked={Boolean(i.featured)}
                />
                Featured
              </label>
              {["عربي أولًا", "يدعم اللهجات", "مراجَع"].map((b) => (
                <label key={b}>
                  <input
                    type="checkbox"
                    name="badges"
                    value={b}
                    defaultChecked={i.badges.includes(b)}
                  />
                  {b}
                </label>
              ))}
              <button>{dictionary(lang).ui11}</button>
            </form>
          </details>
        ))}
      {tab === "invites" && <SecretCreate lang={lang} invite />}
      {["articles", "events", "sources"].includes(tab) && (
        <Editor type={type} lang={lang} articles={articleOptions} />
      )}{" "}
      {list.map((r) => (
        <details className="panel admin-row" key={r.id}>
          <summary>
            {String(r.data.title || r.data.label || r.data.url || r.id)} ·{" "}
            {r.status}
          </summary>
          {["article", "event", "event_source"].includes(r.type) ? (
            <Editor
              type={r.type}
              lang={lang}
              record={r}
              articles={articleOptions}
            />
          ) : (
            <>
              <pre>{JSON.stringify(r.data, null, 2)}</pre>
              {r.type === "deployment" ? (
                <form className="stack" action={adminAction}>
                  <input type="hidden" name="action" value="deployment" />
                  <input type="hidden" name="id" value={r.id} />
                  <Input name="url" type="url" value={r.data.url} />
                  <button>{dictionary(lang).ui12}</button>
                </form>
              ) : (
                <form className="stack" action={adminAction}>
                  <input name="action" type="hidden" value="moderate" />
                  <input name="id" type="hidden" value={r.id} />
                  <input name="type" type="hidden" value={r.type} />
                  <select name="status" defaultValue={r.status}>
                    {[
                      "pending",
                      "published",
                      "hidden",
                      "resolved",
                      "unused",
                      "revoked",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button>{dictionary(lang).ui11}</button>
                </form>
              )}
            </>
          )}
        </details>
      ))}
      <nav className="tabs">
        <Link href={`?page=${Math.max(1, Number(query.page || 1) - 1)}`}>{dictionary(lang).ui13}</Link>
        <Link href={`?page=${Number(query.page || 1) + 1}`}>{dictionary(lang).ui14}</Link>
      </nav>
    </div>
  );
}
function Editor({
  type,
  record,
  lang,
  articles,
}: {
  articles: { id: string; data: Record<string, unknown> }[];
  type: string;
  record?: { id: string; data: Record<string, unknown>; status: string };
  lang: string;
}) {
  const data = record?.data || {};
  return (
    <details className="panel admin-row" open={Boolean(record)}>
      <summary>
        {record ? dictionary(lang).ui8 : dictionary(lang).ui9} {type}
      </summary>
      <form action={adminAction} className="stack">
        <input name="action" type="hidden" value={type} />
        <input name="id" type="hidden" value={record?.id || ""} />
        {(type === "article"
          ? ["title", "slug", "description", "category", "author", "cover"]
          : type === "event"
            ? ["title", "description", "city", "country", "url"]
            : ["title", "url"]
        ).map((k) => (
          <Input key={k} name={k} value={data[k]} />
        ))}
        {type === "article" && (
          <>
            <label>{dictionary(lang).ui15}<select
                name="translationOf"
                defaultValue={String(data.translationOf || "")}
              >
                <option value="">—</option>
                {articles
                  .filter((a) => a.id !== record?.id)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {String(a.data.title)} ({String(a.data.language)})
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Language
              <select
                name="language"
                defaultValue={String(data.language || lang)}
              >
                <option>ar</option>
                <option>en</option>
              </select>
            </label>
            <label>
              Markdown
              <textarea
                name="body"
                rows={18}
                defaultValue={String(data.body || "")}
              />
            </label>
          </>
        )}
        {type === "event" && (
          <>
            <Input
              name="start"
              type="datetime-local"
              value={String(data.start || "").slice(0, 16)}
            />
            <Input
              name="end"
              type="datetime-local"
              value={String(data.end || "").slice(0, 16)}
            />
            <label>
              Type
              <select
                name="eventType"
                defaultValue={String(data.eventType || "conference")}
              >
                {["conference", "expo", "meetup", "workshop", "webinar"].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            </label>
            <label>
              <input
                name="online"
                type="checkbox"
                defaultChecked={Boolean(data.online)}
              />
              Online
            </label>
            <label>
              <input
                name="isExample"
                type="checkbox"
                defaultChecked={Boolean(data.isExample)}
              />{dictionary(lang).ui7}</label>
          </>
        )}
        {type === "event_source" && (
          <>
            <label>
              Format
              <select name="format" defaultValue={String(data.format || "rss")}>
                <option>rss</option>
                <option>ical</option>
                <option>jsonld</option>
              </select>
            </label>
            <label>
              <input
                name="enabled"
                type="checkbox"
                defaultChecked={Boolean(data.enabled)}
              />
              Enabled (verify robots and parser first)
            </label>
            <label>
              <input
                name="trusted"
                type="checkbox"
                defaultChecked={Boolean(data.trusted)}
              />
              Trusted: auto-publish
            </label>
            <p>{String(data.note || data.error || "")}</p>
          </>
        )}
        <label>
          Status
          <select name="status" defaultValue={record?.status || "draft"}>
            {["draft", "pending", "published", "hidden"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button>{dictionary(lang).ui11}</button>
      </form>
    </details>
  );
}
