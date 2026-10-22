import Link from "next/link";
import { notFound } from "next/navigation";
import { dictionary } from "@/i18n";
import { currentUser } from "@/lib/auth";
import { LanguageSwitch } from "@/components/language-switch";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!["ar", "en"].includes(lang)) notFound();
  const d = dictionary(lang),
    u = await currentUser();
  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header>
        <div className="nav wrap">
          <Link href={`/${lang}`} className="brand">
            <span className="brand-icon">ض</span>
            <span>
              {d.name}
              {lang === "en" && <small>DHAD HUB</small>}
            </span>
          </Link>
          <nav className="desktop">
            {["hub", "skills", "events", "articles"].map((k) => (
              <Link
                key={k}
                href={`/${lang}/${({ hub: "khalil", events: "okaz", skills: "duali", articles: "muqaffa" } as Record<string, string>)[k] || k}`}
              >
                {d[k as "hub"]}
              </Link>
            ))}
          </nav>
          <div className="nav-end">
            <LanguageSwitch lang={lang} />
            <Link
              className="login desktop"
              href={`/${lang}/${u ? "settings" : "login"}`}
            >
              {u ? u.username : d.login}
            </Link>
            <Link className="button small" href={`/${lang}/submit`}>
              ＋ {d.submit}
            </Link>
            <details className="mobile">
              <summary aria-label={lang === "ar" ? "القائمة" : "Menu"}>☰</summary>
              <nav>
                {["hub", "skills", "events", "articles", "settings"].map(
                  (k) => (
                    <Link
                      key={k}
                      href={`/${lang}/${({ hub: "khalil", events: "okaz", skills: "duali", articles: "muqaffa" } as Record<string, string>)[k] || k}`}
                    >
                      {d[k as "hub"]}
                    </Link>
                  ),
                )}
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap footer-grid">
          <div>
            <Link className="brand" href={`/${lang}`}>
              ض · {d.name}
            </Link>
            <p>{d.tagline}</p>
          </div>
          <div>
            {["about", "privacy", "terms", "contact", "docs/api"].map((k) => (
              <Link
                key={k}
                href={`/${lang}/${({ hub: "khalil", events: "okaz", skills: "duali", articles: "muqaffa" } as Record<string, string>)[k] || k}`}
              >
                {k === "docs/api" ? d.docs : d[k as "about"]}
              </Link>
            ))}
          </div>
          <p className="muted">
            {lang === "ar"
              ? "من المجتمع، وللمجتمع."
              : "From the community, for the community."}
            <br />
            {d.text9}
          </p>
        </div>
      </footer>
    </div>
  );
}
