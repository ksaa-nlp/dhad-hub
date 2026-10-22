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
    <div className="wrap page narrow">
      <h1>{d.submit}</h1>
      <p className="muted">
        تقديم ← فحص آلي ← مراجعة بشرية ← نشر / Submit → Check → Review → Publish
      </p>
      <div className="tabs">
        {[
          ["external", "رابط خارجي / External link"],
          ["hosted", "نشر بالدعوة / Deploy"],
          ["model", "Hugging Face"],
        ].map(([v, t]) => (
          <Link key={v} href={`?tab=${v}`}>
            {t}
          </Link>
        ))}
      </div>
      {tab === "hosted" && (
        <p className="notice">
          {d.hosting} · بدون إعداد Coolify: بانتظار نشر يدوي / Without Coolify
          configuration: pending manual deployment.
        </p>
      )}
      <form action={submitItem} className="panel stack">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="kind" value={tab} />
        <label>
          المالك / Owner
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
          <HFPreview />
        ) : tab === "hosted" ? (
          <>
            <Field name="invite" label="رمز الدعوة / Invite code" required />
            <Field name="repo" label="Git repository URL" />
            <Field name="image" label="Docker image (alternative)" />
            <Field name="branch" label="Branch" value="main" />
            <Field name="port" label="Port" type="number" value="3000" />
            <Field
              name="dockerfile"
              label="Dockerfile path"
              value="/Dockerfile"
            />
          </>
        ) : (
          <>
            <Field name="url" label={d.url} type="url" required />
            <Field name="logo" label="Logo URL" type="url" />
          </>
        )}
        {tab !== "model" && <Field name="license" label={d.license} required />}
        <fieldset>
          <legend>اللهجات / Dialects</legend>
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
