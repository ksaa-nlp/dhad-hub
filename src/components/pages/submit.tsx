import { HeaderBand } from "@/components/design";
import { dictionary } from "@/i18n";
import { submitItem } from "@/app/actions";
import { HFPreview } from "@/components/hf-preview";
import { categories } from "@/i18n";
import { contentList } from "@/lib/content";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Field, context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  if (!u) redirect(`/${lang}/login`);
  const tab = p.tab || "external";
  const orgs = await contentList("org", { member: u.id, limit: 100 });
  return (
    <div className="wrap page submit-page">
      <HeaderBand
        lang={lang}
        title={d.submit}
        subtitle={dictionary(lang).ui35}
        image="khalil"
        letter="ض"
      />
      <p className="muted">{dictionary(lang).ui35}</p>
      <div className="tabs">
        {[
          ["external", dictionary(lang).ui33],
          ["hosted", dictionary(lang).ui34],
          ["model", d.repositoryId],
        ].map(([v, t]) => (
          <Link key={v} href={`?tab=${v}`}>
            {t}
          </Link>
        ))}
      </div>
      {tab === "hosted" && (
        <p className="notice">
          {d.hosting} · {d.hostingNotice}
        </p>
      )}
      <form action={submitItem} className="panel stack submit-form">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="kind" value={tab} />
        <label>
          {dictionary(lang).ui36}
          <select name="owner">
            <option value={u.username}>{u.username}</option>
            {orgs.map((o) => (
              <option key={o.id} value={String(o.data.slug)}>
                {String(o.data.title)}
              </option>
            ))}
          </select>
        </label>
        <Field name="title" label={d.title} required />
        <label>
          {d.description}
          <textarea name="description" required rows={4} maxLength={3000} />
        </label>
        <label>
          {d.category}
          <select name="category">
            {categories.map((c) => (
              <option key={c[0]} value={c[0]}>
                {c[lang === "ar" ? 1 : 2]}
              </option>
            ))}
          </select>
        </label>
        {tab === "model" ? (
          <HFPreview lang={lang} />
        ) : tab === "hosted" ? (
          <>
            <Field name="invite" label={dictionary(lang).ui32} required />
            <Field name="repo" label={d.repo} />
            <Field name="image" label={d.imageAlternative} />
            <Field name="branch" label={d.branch} value="main" />
            <Field name="port" label={d.port} type="number" value="3000" />
            <Field name="dockerfile" label={d.dockerfile} value="/Dockerfile" />
          </>
        ) : (
          <>
            <Field name="url" label={d.url} type="url" required />
            <Field name="logo" label={d.logoUrl} type="url" />
          </>
        )}
        {tab !== "model" && <Field name="license" label={d.license} required />}
        <fieldset>
          <legend>{dictionary(lang).ui37}</legend>
          <div className="chips">
            {["MSA", "Gulf", "Levantine", "Egyptian", "Maghrebi", "Iraqi"].map(
              (x) => (
                <label key={x}>
                  <input type="checkbox" name="dialects" value={x} />
                  {x}
                </label>
              ),
            )}
          </div>
        </fieldset>
        <button>{d.submit}</button>
      </form>
    </div>
  );
}
