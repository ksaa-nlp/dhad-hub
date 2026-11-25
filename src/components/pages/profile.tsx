import { dictionary } from "@/i18n";
import { manageMember } from "@/app/actions";
import { ItemCard } from "@/components/cards";
import { Pagination } from "@/components/pagination";
import { db } from "@/db";
import { items, users } from "@/db/schema";
import { contentList, offsetFor } from "@/lib/content";
import { and, eq, notLike } from "drizzle-orm";
import { CURATOR_ACCOUNT } from "@/lib/attribution";
import { notFound } from "next/navigation";
import { Field, context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const name = decodeURIComponent(path[1] || "");
  const profile =
    section === "u"
      ? (await db.select().from(users).where(eq(users.username, name)))[0]
      : (await contentList("org", { id: "org:" + name, limit: 1 }))[0];
  const list = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.owner, name),
        eq(items.status, "published"),
        // Curated external tools are listings, not the curator's own work.
        name === CURATOR_ACCOUNT ? notLike(items.id, "tool:%") : undefined,
      ),
    )
    .limit(24)
    .offset(offsetFor(p.page));
  if (!profile && !list.length) notFound();
  return (
    <div className="wrap page">
      <h1>
        {section === "u"
          ? "@" + name
          : String(profile && "data" in profile ? profile.data.title : name)}
      </h1>
      {profile && "data" in profile && (
        <>
          <p>{((profile.data.members as string[]) || []).join(" · ")}</p>
          {u && (profile.owner === u.id || u.role === "admin") && (
            <form action={manageMember} className="panel stack narrow">
              <input name="slug" type="hidden" value={name} />
              <Field name="username" label={dictionary(lang).ui38} required />
              <select name="operation">
                <option value="add">{dictionary(lang).ui46}</option>
                <option value="remove">{dictionary(lang).ui47}</option>
              </select>
              <button>{d.save}</button>
            </form>
          )}
        </>
      )}
      <div className="cards">
        {list.map((i) => (
          <ItemCard key={i.id} item={i} lang={lang} />
        ))}
      </div>
      <Pagination lang={lang} query={p} more={list.length === 24} />
    </div>
  );
}
