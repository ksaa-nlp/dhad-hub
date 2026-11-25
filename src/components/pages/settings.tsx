import { dictionary } from "@/i18n";
import { createOrg, logout, revokeKey } from "@/app/actions";
import { SecretCreate } from "@/components/secret-create";
import { db } from "@/db";
import { apiKeys, items } from "@/db/schema";
import { offsetFor } from "@/lib/content";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Field, context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  if (!u) redirect(`/${lang}/login`);
  const keys = await db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.userId, u.id))
      .limit(100),
    own = await db
      .select()
      .from(items)
      .where(eq(items.owner, u.username))
      .limit(24)
      .offset(offsetFor(p.page));
  return (
    <div className="wrap page narrow">
      <h1>{d.settings}</h1>
      <div className="tabs">
        <Link href={`/${lang}/u/${u.username}`}>@{u.username}</Link>
        {u.role === "admin" && <Link href={`/${lang}/admin`}>{d.admin}</Link>}
        <form action={logout}>
          <input type="hidden" name="lang" value={lang} />
          <button>{d.logout}</button>
        </form>
      </div>
      {p.submitted && <p className="success">{d.pending}</p>}
      <h2>{d.apiKeys}</h2>
      <SecretCreate lang={lang} />
      {keys.map((k) => (
        <form key={k.id} className="panel" action={revokeKey}>
          <input name="id" type="hidden" value={k.id} />
          {k.name} <button>{dictionary(lang).ui43}</button>
        </form>
      ))}
      <h2>{dictionary(lang).ui44}</h2>
      {own.map((i) => (
        <p key={i.id}>
          {i.title} · {i.status}
        </p>
      ))}
      <h2>{dictionary(lang).ui45}</h2>
      <form className="panel stack" action={createOrg}>
        <input type="hidden" name="lang" value={lang} />
        <Field name="title" label={d.title} required />
        <Field name="slug" label={d.slug} required />
        <button>{d.add}</button>
      </form>
    </div>
  );
}
