import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { eq, and } from "drizzle-orm";
import { db, sql } from "@/db";
import { items, records, users, apiKeys } from "@/db/schema";
import { dictionary, categories } from "@/i18n";
import { hubSearch, publicRecords } from "@/lib/queries";
import { currentUser } from "@/lib/auth";
import { jsonLd, site } from "@/lib/utils";
import { ItemCard, ArticleCard, EventCard } from "@/components/cards";
import { Markdown } from "@/components/markdown";
import { Playground } from "@/components/playground";
import {
  login,
  githubLogin,
  register,
  logout,
  submitItem,
  interact,
  createApiKey,
  revokeKey,
  createOrg,
  manageMember,
} from "@/app/actions";
import { SecretCreate } from "@/components/secret-create";
import { HFPreview } from "@/components/hf-preview";
import { Admin } from "@/components/admin";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ lang: string; path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, path = [] } = await params;
  const d = dictionary(lang),
    other = lang === "ar" ? "en" : "ar";
  const canonical = `${site()}/${lang}${path.length ? "/" + path.map(encodeURIComponent).join("/") : ""}`;
  let title = (d as Record<string, string>)[path[0]] || d.name,
    description = d.intro,
    images: string[] = [];
  let languages: Record<string, string> = {
    [lang]: canonical,
    [other]: `${site()}/${other}${path.length ? "/" + path.map(encodeURIComponent).join("/") : ""}`,
  };
  let article = false;
  if (path[0] === "articles" && path[1]) {
    const all = await publicRecords("article");
    const a = all.find(
      (a) =>
        a.data.slug === decodeURIComponent(path[1]) && a.data.language === lang,
    );
    languages = { [lang]: canonical };
    if (a) {
      article = true;
      title = String(a.data.title);
      description = String(a.data.description);
      if (a.data.cover && /^https?:\/\//.test(String(a.data.cover)))
        images = [String(a.data.cover)];
      const pair = all.find(
        (x) =>
          x.data.language === other &&
          (x.id === a.data.translationOf || x.data.translationOf === a.id),
      );
      if (pair)
        languages[other] =
          `${site()}/${other}/articles/${encodeURIComponent(String(pair.data.slug))}`;
    }
  }
  if (path[0] === "hub" && path[2]) {
    const [i] = await db
      .select()
      .from(items)
      .where(
        and(
          eq(items.slug, decodeURIComponent(path[2])),
          eq(items.owner, decodeURIComponent(path[1])),
          eq(items.status, "published"),
        ),
      );
    if (i) {
      title = i.title;
      description = i.description;
    }
  }
  if (path[0] === "events" && path[1]) {
    const e = (await publicRecords("event")).find((e) => e.id === path[1]);
    if (e) {
      title = String(e.data.title);
      description = String(e.data.description);
    }
  }
  const privatePage = [
    "admin",
    "settings",
    "submit",
    "login",
    "register",
    "deployments",
  ].includes(path[0]);
  return {
    title: `${title} | Dhad Hub`,
    description,
    alternates: { canonical, languages },
    robots: privatePage ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      locale: lang === "ar" ? "ar_SA" : "en_US",
      type: article ? "article" : "website",
      ...(images.length ? { images } : {}),
    },
  };
}
const Field = ({
  name,
  label,
  type = "text",
  required = false,
  value,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  value?: string;
}) => (
  <label>
    {label}
    <input name={name} type={type} required={required} defaultValue={value} />
  </label>
);
export default async function Page({ params, searchParams }: Props) {
  const { lang, path = [] } = await params,
    p = Object.fromEntries(
      Object.entries(await searchParams).map(([k, v]) => [
        k,
        Array.isArray(v) ? v[0] : v,
      ]),
    ),
    d = dictionary(lang),
    section = path[0] || "",
    u = await currentUser();
  const shapes: Record<string, number[]> = {
    hub: [1, 3],
    events: [1, 2],
    articles: [1, 2],
    u: [2],
    org: [2],
    deployments: [2],
    admin: [1, 2],
    docs: [2],
    submit: [1],
    login: [1],
    register: [1],
    settings: [1],
    skills: [1],
    about: [1],
    privacy: [1],
    terms: [1],
    contact: [1],
  };
  if (
    section &&
    (!shapes[section]?.includes(path.length) ||
      (section === "docs" && path[1] !== "api"))
  )
    notFound();
  const heading = (title: string, href: string, kicker?: string) => (
    <div className="section-heading">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        <h2>{title}</h2>
      </div>
      <Link href={`/${lang}/${href}`}>{d.all} ←</Link>
    </div>
  );
  if (!section) {
    const trending = await hubSearch(),
      articles = (await publicRecords("article"))
        .filter((a) => a.data.language === lang)
        .slice(0, 3),
      events = (await publicRecords("event"))
        .filter((e) => Date.parse(String(e.data.start)) >= Date.now())
        .sort((a, b) =>
          String(a.data.start).localeCompare(String(b.data.start)),
        )
        .slice(0, 3);
    return (
      <>
        <section className="hero">
          <div className="wrap">
            <div className="hero-layout">
              <div>
                <span className="eyebrow">
                  <span className="dot" />
                  {lang === "ar"
                    ? "تقنية تتحدث لغتك"
                    : "Technology that speaks your language"}
                </span>
                <h1>
                  {lang === "ar" ? (
                    <>
                      كل ما تحتاجه لبناء
                      <br />
                      <em>تجربتك العربية القادمة.</em>
                    </>
                  ) : (
                    <>
                      Build your next
                      <br />
                      <em>Arabic experience.</em>
                    </>
                  )}
                </h1>
                <p>{d.intro}</p>
                <form className="searchbox" action={`/${lang}/hub`}>
                  <input
                    aria-label={d.search}
                    name="q"
                    placeholder={d.search}
                  />
                  <button>{lang === "ar" ? "ابحث ←" : "Search →"}</button>
                </form>
                <div className="hero-links">
                  <Link href={`/${lang}/hub`}>{d.hub} ←</Link>
                  <span className="muted">
                    {lang === "ar"
                      ? "مفتوح للمجتمع، مصمم للعربية"
                      : "Open to the community. Made for Arabic."}
                  </span>
                </div>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="orbit" />
                <div className="orbit two" />
                <div className="floating">
                  <b>⌘</b> نماذج مفتوحة المصدر
                </div>
                <div className="floating">
                  <b>↗</b> أدوات تخدم لغتنا
                </div>
                <div className="floating">
                  <b>✦</b> عربي أولًا
                </div>
                <span className="arabic-glyph">ض</span>
              </div>
            </div>
            <div className="hero-foot">
              <span>
                {lang === "ar" ? "أدوات ونماذج حقيقية" : "Real tools & models"}
              </span>
              <span>
                {lang === "ar" ? "مهارات عبر API" : "Skills through an API"}
              </span>
              <span>
                {lang === "ar"
                  ? "مجتمع يبني بالعربية"
                  : "A community building in Arabic"}
              </span>
            </div>
          </div>
        </section>
        <div className="wrap section">
          {heading(d.trending, "hub", "THE ARABIC TOOLBOX")}
          <div className="cards">
            {trending.items.slice(0, 6).map((i) => (
              <ItemCard key={i.id} item={i} lang={lang} />
            ))}
          </div>
        </div>
        <section className="tinted">
          <div className="wrap section">
            {heading(d.categories, "hub")}
            <div className="category-grid">
              {categories.map((c, i) => (
                <Link
                  key={c[0]}
                  className="category"
                  href={`/${lang}/hub?category=${c[0]}`}
                >
                  <span>
                    {
                      [
                        "✓",
                        "◌",
                        "⌘",
                        "▧",
                        "♫",
                        "⇄",
                        "۞",
                        "▤",
                        "▦",
                        "◈",
                        "أ",
                        "⌁",
                        "⇤",
                      ][i]
                    }
                  </span>
                  {c[lang === "ar" ? 1 : 2]}
                  <span
                    style={{
                      marginInlineStart: "auto",
                      background: "transparent",
                      fontSize: 13,
                    }}
                  >
                    ←
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <div className="wrap section">
          {heading(d.latest, "articles", "READ. LEARN. BUILD.")}
          <div className="cards">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} lang={lang} />
            ))}
          </div>
        </div>
        <div className="wrap section">
          {heading(d.upcoming, "events")}
          <div className="cards">
            {events.map((e) => (
              <EventCard key={e.id} event={e} lang={lang} />
            ))}
          </div>
          {!events.length && (
            <div className="empty">
              {lang === "ar"
                ? "نراجع المصادر لنشارك هنا فعاليات موثوقة."
                : "We review sources to share verified events here."}
            </div>
          )}
        </div>
        <div className="wrap section">
          <div className="official">
            <h2>{d.official}</h2>
            <p>{d.independent}</p>
            <div className="official-links">
              {[
                ["سِوار", "https://siwar.ksaa.gov.sa/"],
                ["فلك", "https://falak.ksaa.gov.sa/"],
                ["بلسم", "https://benchmarks.ksaa.gov.sa/b/balsam"],
                ["مصادر", "https://arbml.github.io/masader/"],
              ].map(([t, h]) => (
                <a key={t} href={h} target="_blank" rel="noopener noreferrer">
                  {t} ↗
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="wrap section">
          <div className="cta">
            <div>
              <h2>
                {lang === "ar"
                  ? "تبني شيئًا يخدم العربية؟"
                  : "Building something for Arabic?"}
              </h2>
              <p>
                {lang === "ar"
                  ? "امنح مشروعك مكانه بين أدوات مجتمعنا."
                  : "Give your project a home in our community directory."}
              </p>
            </div>
            <Link className="button" href={`/${lang}/submit`}>
              ＋ {d.submit}
            </Link>
          </div>
        </div>
      </>
    );
  }
  if (section === "hub" && !path[1]) {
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
            <option value="">
              {lang === "ar" ? "كل الأنواع" : "All types"}
            </option>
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
              {[
                "MSA",
                "Gulf",
                "Levantine",
                "Egyptian",
                "Maghrebi",
                "Iraqi",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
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
  if (section === "hub" && path[2]) {
    const [i] = await db
      .select()
      .from(items)
      .where(
        and(
          eq(items.slug, decodeURIComponent(path[2])),
          eq(items.owner, decodeURIComponent(path[1])),
          eq(items.status, "published"),
        ),
      );
    if (!i) notFound();
    const [count] =
      await sql`select count(*)::int as n from likes where item_id=${i.id}`;
    return (
      <div className="wrap page">
        <div className="muted">
          <Link href={`/${lang}/hub`}>{d.hub}</Link> / {i.owner}
        </div>
        <div className="detail-head">
          <div>
            <h1 dir="auto">{i.title}</h1>
            <p>{i.description}</p>
            <div className="chips">
              {i.badges.map((b) => (
                <span key={b} className="chip badge">
                  {b}
                </span>
              ))}
            </div>
          </div>
          <a
            className="button"
            href={i.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {d.try} ↗
          </a>
        </div>
        <div className="detail-grid">
          <article className="panel">
            <Markdown text={i.readme || i.description} />
          </article>
          <aside className="panel stack">
            <Link href={`/${lang}/u/${i.owner}`}>@{i.owner}</Link>
            <div>
              {d.license}: {i.license}
            </div>
            <div className="chips">
              {[...i.tags, ...i.dialects].map((t) => (
                <span className="chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
            {i.kind === "model" && (
              <>
                <a href={i.url}>Hugging Face ↗</a>
                {i.metadata.fetched ? (
                  <div>
                    Downloads: {String(i.metadata.downloads ?? "—")}
                    <br />
                    Likes: {String(i.metadata.likes ?? "—")}
                    <br />
                    {String(i.metadata.pipeline_tag || "")}
                    <br />
                    {String(i.metadata.lastModified || "")}
                  </div>
                ) : (
                  <p>لم تُجلب البيانات بعد / Metadata not fetched yet</p>
                )}
              </>
            )}
            <form action={interact}>
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="id" value={i.id} />
              <button name="action" value="like">
                ♡ {d.like} · {count.n}
              </button>
            </form>
            <form className="stack" action={interact}>
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="id" value={i.id} />
              <label>
                {d.report}
                <textarea name="reason" required maxLength={2000} />
              </label>
              <button name="action" value="report">
                {d.report}
              </button>
            </form>
          </aside>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": i.kind === "dataset" ? "Dataset" : "SoftwareApplication",
              name: i.title,
              description: i.description,
              url: i.url,
              license: i.license,
              applicationCategory: i.category,
            }),
          }}
        />
      </div>
    );
  }
  if (section === "submit") {
    if (!u) redirect(`/${lang}/login`);
    const tab = p.tab || "external";
    const orgs = (
      await db.select().from(records).where(eq(records.type, "org"))
    ).filter(
      (o) =>
        Array.isArray(o.data.members) && o.data.members.includes(u.username),
    );
    return (
      <div className="wrap page narrow">
        <h1>{d.submit}</h1>
        <p className="muted">
          تقديم ← فحص آلي ← مراجعة بشرية ← نشر / Submit → Check → Review →
          Publish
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
          {tab !== "model" && (
            <Field name="license" label={d.license} required />
          )}
          <fieldset>
            <legend>اللهجات / Dialects</legend>
            <div className="chips">
              {[
                "MSA",
                "Gulf",
                "Levantine",
                "Egyptian",
                "Maghrebi",
                "Iraqi",
              ].map((x) => (
                <label key={x}>
                  <input type="checkbox" name="dialects" value={x} />
                  {x}
                </label>
              ))}
            </div>
          </fieldset>
          <button>{d.submit}</button>
        </form>
      </div>
    );
  }
  if (section === "login" || section === "register") {
    const registration = section === "register";
    return (
      <div className="wrap page narrow">
        <h1>{registration ? "إنشاء حساب / Create account" : d.login}</h1>
        <form className="panel stack" action={registration ? register : login}>
          <input type="hidden" name="lang" value={lang} />
          {registration && (
            <Field name="username" label="اسم المستخدم / Username" required />
          )}
          <Field
            name="email"
            label="Email / البريد الإلكتروني"
            type="email"
            required
          />
          <Field
            name="password"
            label="كلمة المرور (12 حرفًا على الأقل للتسجيل) / Password"
            type="password"
            required
          />
          <button>{registration ? "إنشاء حساب / Register" : d.login}</button>
          <Link href={`/${lang}/${registration ? "login" : "register"}`}>
            {registration ? d.login : "إنشاء حساب / Create account"}
          </Link>
        </form>
        {process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET && (
          <form action={githubLogin}>
            <input type="hidden" name="lang" value={lang} />
            <button>GitHub</button>
          </form>
        )}
      </div>
    );
  }
  if (section === "skills")
    return (
      <div className="wrap page narrow">
        <h1>{d.skills}</h1>
        <p className="muted">
          {lang === "ar"
            ? "قدرات لغوية، من دون كتابة كود. سجّل الدخول للتجربة."
            : "Language capabilities, without code. Sign in to try."}
        </p>
        {!process.env.HF_TOKEN && !process.env.OPENAI_API_KEY && (
          <p className="notice">{d.disabled}</p>
        )}
        <Playground lang={lang} />
        <Link href={`/${lang}/docs/api`}>{d.docs} ←</Link>
      </div>
    );
  if (section === "settings") {
    if (!u) redirect(`/${lang}/login`);
    const keys = await db
        .select()
        .from(apiKeys)
        .where(eq(apiKeys.userId, u.id)),
      own = await db.select().from(items).where(eq(items.owner, u.username));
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
        <h2>API keys</h2>
        <SecretCreate />
        {keys.map((k) => (
          <form key={k.id} className="panel" action={revokeKey}>
            <input name="id" type="hidden" value={k.id} />
            {k.name} <button>إلغاء / Revoke</button>
          </form>
        ))}
        <h2>مشاريعي / My submissions</h2>
        {own.map((i) => (
          <p key={i.id}>
            {i.title} · {i.status}
          </p>
        ))}
        <h2>منظمة جديدة / New organization</h2>
        <form className="panel stack" action={createOrg}>
          <input type="hidden" name="lang" value={lang} />
          <Field name="title" label={d.title} required />
          <Field name="slug" label="Slug" required />
          <button>{d.add}</button>
        </form>
      </div>
    );
  }
  if (section === "u" || section === "org") {
    const name = decodeURIComponent(path[1] || "");
    const profile =
      section === "u"
        ? (await db.select().from(users).where(eq(users.username, name)))[0]
        : (
            await db
              .select()
              .from(records)
              .where(eq(records.id, "org:" + name))
          )[0];
    const list = await db
      .select()
      .from(items)
      .where(and(eq(items.owner, name), eq(items.status, "published")));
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
                <Field
                  name="username"
                  label="اسم المستخدم / Username"
                  required
                />
                <select name="operation">
                  <option value="add">إضافة عضو / Add member</option>
                  <option value="remove">إزالة عضو / Remove member</option>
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
      </div>
    );
  }
  if (section === "deployments") {
    if (!u) redirect(`/${lang}/login`);
    const [r] = await db
      .select()
      .from(records)
      .where(
        and(eq(records.id, path[1] || ""), eq(records.type, "deployment")),
      );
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
                {s === "pending_manual"
                  ? "بانتظار نشر يدوي / pending_manual"
                  : s}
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
  if (section === "articles") {
    const articles = (await publicRecords("article")).filter(
      (a) => a.data.language === lang,
    );
    if (path[1]) {
      const a = articles.find(
        (a) => a.data.slug === decodeURIComponent(path[1]),
      );
      if (!a) notFound();
      return (
        <article className="wrap page narrow">
          <span className="chip">{String(a.data.category)}</span>
          <h1>{String(a.data.title)}</h1>
          <p className="muted">
            {String(a.data.author)} · {a.createdAt.toLocaleDateString(lang)}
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
        <h1>{d.articles}</h1>
        <p className="muted">
          {lang === "ar"
            ? "أفكار وأدلة عملية لبناء تقنية أفضل للعربية."
            : "Practical guides to building better Arabic technology."}
        </p>
        <div className="cards">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
        </div>
      </div>
    );
  }
  if (section === "events") {
    let events = await publicRecords("event");
    if (path[1]) {
      const e = events.find((e) => e.id === path[1]);
      if (!e) notFound();
      return (
        <div className="wrap page narrow">
          <EventCard event={e} lang={lang} />
          <p>{String(e.data.description)}</p>
          <a
            className="button"
            href={String(e.data.url)}
            rel="noopener noreferrer"
          >
            المصدر / Source ↗
          </a>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: jsonLd({
                "@context": "https://schema.org",
                "@type": "Event",
                name: e.data.title,
                startDate: e.data.start,
                endDate: e.data.end,
                description: e.data.description,
                url: e.data.url,
                eventAttendanceMode: e.data.online
                  ? "https://schema.org/OnlineEventAttendanceMode"
                  : "https://schema.org/OfflineEventAttendanceMode",
                location: e.data.online
                  ? { "@type": "VirtualLocation", url: e.data.url }
                  : {
                      "@type": "Place",
                      name: e.data.city,
                      address: {
                        "@type": "PostalAddress",
                        addressLocality: e.data.city,
                        addressCountry: e.data.country,
                      },
                    },
              }),
            }}
          />
        </div>
      );
    }
    events = events
      .filter(
        (e) =>
          (!p.type || e.data.eventType === p.type) &&
          (!p.mode || (p.mode === "online") === Boolean(e.data.online)) &&
          (!p.city || String(e.data.city).includes(p.city)) &&
          (!p.country || String(e.data.country).includes(p.country)) &&
          (!p.from || String(e.data.start) >= p.from) &&
          (!p.to || String(e.data.start).slice(0, 10) <= p.to),
      )
      .sort((a, b) => String(a.data.start).localeCompare(String(b.data.start)));
    const month = /^\d{4}-\d{2}$/.test(p.month || "")
        ? p.month!
        : new Date().toISOString().slice(0, 7),
      first = new Date(month + "-01T00:00:00Z"),
      days = new Date(
        first.getUTCFullYear(),
        first.getUTCMonth() + 1,
        0,
      ).getUTCDate();
    return (
      <div className="wrap page">
        <h1>{d.events}</h1>
        <div className="tabs">
          <Link href="?view=list">قائمة / List</Link>
          <Link href="?view=calendar">تقويم / Calendar</Link>
        </div>
        <form className="filters">
          <input type="hidden" name="view" value={p.view || "list"} />
          <select name="type" defaultValue={p.type}>
            <option value="">النوع / Type</option>
            {["conference", "expo", "meetup", "workshop", "webinar"].map(
              (t) => (
                <option key={t}>{t}</option>
              ),
            )}
          </select>
          <select name="mode" defaultValue={p.mode}>
            <option value="">الحضور / Attendance</option>
            <option value="online">Online</option>
            <option value="in-person">In person</option>
          </select>
          <input
            name="country"
            placeholder="البلد / Country"
            defaultValue={p.country}
            aria-label="Country"
          />
          <input
            name="city"
            placeholder="المدينة / City"
            defaultValue={p.city}
            aria-label="City"
          />
          <label>
            من / From
            <input type="date" name="from" defaultValue={p.from} />
          </label>
          <label>
            إلى / To
            <input type="date" name="to" defaultValue={p.to} />
          </label>
          <label>
            الشهر / Month
            <input type="month" name="month" defaultValue={month} />
          </label>
          <button>تصفية / Filter</button>
        </form>
        {p.view === "calendar" ? (
          <div className="calendar">
            {Array.from({ length: first.getUTCDay() }, (_, i) => (
              <div key={"blank" + i} />
            ))}
            {Array.from({ length: days }, (_, i) => (
              <div key={i}>
                {i + 1}
                {events
                  .filter(
                    (e) =>
                      String(e.data.start).slice(0, 10) ===
                      `${month}-${String(i + 1).padStart(2, "0")}`,
                  )
                  .map((e) => (
                    <Link key={e.id} href={`/${lang}/events/${e.id}`}>
                      {String(e.data.title)}
                      {e.data.isExample ? " (Example)" : ""}
                    </Link>
                  ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="cards">
            {events.map((e) => (
              <EventCard key={e.id} event={e} lang={lang} />
            ))}
          </div>
        )}
        {!events.length && <p className="empty">{d.empty}</p>}
      </div>
    );
  }
  if (section === "admin") {
    if (u?.role !== "admin") notFound();
    return <Admin lang={lang} tab={path[1] || "dashboard"} query={p} />;
  }
  if (section === "docs")
    return (
      <div className="wrap page narrow">
        <h1>{d.docs}</h1>
        <p>
          أنشئ مفتاحًا من الإعدادات. / Create a key in settings. Limits:{" "}
          {process.env.RATE_LIMIT_PER_MINUTE || 30} requests/minute. Errors: 401
          authentication, 429 rate limit, 503 provider not configured.
        </p>
        <h2>curl</h2>
        <pre>{`curl -X POST '${site()}/api/v1/skills/summarize' \\\n  -H 'Authorization: Bearer dhad_YOUR_KEY' \\\n  -H 'Content-Type: application/json' \\\n  -d '{"text":"تعمل فرق البحث على تطوير نماذج للغة العربية."}'`}</pre>
        <h2>JavaScript</h2>
        <pre>{`const response = await fetch('${site()}/api/v1/skills/translate', {\n  method: 'POST',\n  headers: {Authorization: 'Bearer dhad_YOUR_KEY', 'Content-Type': 'application/json'},\n  body: JSON.stringify({text: 'مرحبا بالعالم', direction: 'ar-en'})\n});\nconsole.log(await response.json());`}</pre>
        <h2>Python</h2>
        <pre>{`import requests\nr = requests.post('${site()}/api/v1/skills/ner',\n  headers={'Authorization': 'Bearer dhad_YOUR_KEY'},\n  json={'text': 'تقع الرياض في المملكة العربية السعودية.'})\nprint(r.status_code, r.json())`}</pre>
        <p>
          Skills: summarize, translate (ar-en / en-ar), ner, sentiment. JSON:{" "}
          {`{ "output": ... }`}. Maximum input: 12000 characters. Responses vary
          by provider.
        </p>
      </div>
    );
  if (["about", "privacy", "terms", "contact"].includes(section))
    return (
      <div className="wrap page narrow">
        <h1>{d[section as "about"]}</h1>
        {section === "about" ? (
          <>
            <p>{d.intro}</p>
            <p>{d.independent}</p>
            <p>
              {lang === "ar"
                ? "نبدأ بدليل منسّق وروابط خارجية، ثم التجارب المستضافة، ثم فتح الاستضافة بالدعوات. تخضع المشاركات لمراجعة بشرية قبل النشر."
                : "We begin with a curated directory and external links, followed by hosted demos and invitation-only hosting. Submissions are reviewed before publication."}
            </p>
          </>
        ) : (
          <>
            <div className="notice">
              مسودة — بانتظار اعتماد النص القانوني / Draft — pending legal text
            </div>
            <p>[PLACEHOLDER: company name / CR number / contact email]</p>
            <p>
              {lang === "ar"
                ? "يُستكمل هذا النص قبل الإطلاق العام. تحفظ المنصة بيانات الحساب والمشاركات ومفاتيح API المجزأة، وتستخدم جلسة دخول آمنة. يجب اعتماد سياسة الاحتفاظ والحذف وشروط المحتوى ومزوّدي المعالجة قبل الإطلاق."
                : "This text must be completed before public launch. The platform stores account data, submissions and hashed API keys and uses an authentication session. Retention, deletion, content terms and processing providers require approval before launch."}
            </p>
          </>
        )}
      </div>
    );
  notFound();
}
