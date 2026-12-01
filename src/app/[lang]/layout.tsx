import Link from "next/link";
import { notFound } from "next/navigation";
import { dictionary } from "@/i18n";
import { currentUser } from "@/lib/auth";
import { LanguageSwitch } from "@/components/language-switch";
import { NavLinks } from "@/components/site-nav";
import { ThemeToggle } from "@/components/theme-toggle";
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
  const sections = [
    ["hub", "khalil"],
    ["skills", "duali"],
    ["events", "okaz"],
    ["articles", "muqaffa"],
  ] as const;
  const sectionItems = sections.map(([key, route]) => ({
    href: `/${lang}/${route}`,
    label: d[key],
  }));
  const menuLabel = lang === "ar" ? "القائمة" : "Menu";
  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="site-header">
        <div className="wrap">
          <div className="nav">
            <Link href={`/${lang}`} className="brand">
              <span className="brand-mark" aria-hidden="true">
                <img
                  className="mark-ink"
                  src="/brand/dhad-mark-ink.png"
                  alt=""
                  width={486}
                  height={322}
                />
                <img
                  className="mark-light"
                  src="/brand/dhad-mark-light.png"
                  alt=""
                  width={486}
                  height={322}
                />
              </span>
              <span>{d.name}</span>
            </Link>
            <NavLinks
              variant="desktop"
              label={menuLabel}
              items={sectionItems}
            />
            <div className="nav-end">
              <ThemeToggle lang={lang} />
              <LanguageSwitch lang={lang} />
              <Link
                className="login desktop"
                href={`/${lang}/${u ? "settings" : "login"}`}
              >
                {u ? u.username : d.login}
              </Link>
              <Link
                className="button small nav-submit"
                href={`/${lang}/submit`}
              >
                <span aria-hidden="true">＋</span>
                <span className="nav-submit-label">{d.submit}</span>
              </Link>
              <NavLinks
                variant="mobile"
                label={menuLabel}
                items={[
                  ...sectionItems,
                  {
                    href: `/${lang}/${u ? "settings" : "login"}`,
                    label: u ? u.username : d.login,
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap footer-grid">
          <div>
            <Link className="brand" href={`/${lang}`}>
              <span className="brand-mark" aria-hidden="true">
                <img
                  className="mark-ink"
                  src="/brand/dhad-mark-ink.png"
                  alt=""
                  width={486}
                  height={322}
                />
                <img
                  className="mark-light"
                  src="/brand/dhad-mark-light.png"
                  alt=""
                  width={486}
                  height={322}
                />
              </span>
              <span>{d.name}</span>
            </Link>
            <p>{d.tagline}</p>
            <p>{d.text9}</p>
          </div>
          <div>
            <h2>{lang === "ar" ? "الأقسام" : "Sections"}</h2>
            {sectionItems.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
          <div>
            <h2>{lang === "ar" ? "المنصة" : "Platform"}</h2>
            <Link href={`/${lang}/about`}>{d.about}</Link>
            <Link href={`/${lang}/contact`}>{d.contact}</Link>
            <Link href={`/${lang}/docs/api`}>{d.docs}</Link>
            <Link href={`/${lang}/submit`}>{d.submit}</Link>
          </div>
          <div>
            <h2>{lang === "ar" ? "المجتمع" : "Community"}</h2>
            <Link href={`/${lang}/privacy`}>{d.privacy}</Link>
            <Link href={`/${lang}/terms`}>{d.terms}</Link>
            <Link href={`/${lang}/${u ? "settings" : "login"}`}>
              {u ? u.username : d.login}
            </Link>
            <p>
              {lang === "ar"
                ? "من المجتمع، وللمجتمع."
                : "From the community, for the community."}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
