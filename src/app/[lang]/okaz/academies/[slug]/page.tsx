import { getAcademy } from "@/lib/academy-query";
import {
  academyMetadata,
  hasCoordinates,
  type MapEntry,
  isSaudi,
} from "@/lib/academies";
import { MiniMap } from "@/components/map-view";
import { Artwork } from "@/components/design";
import { logoFor } from "@/lib/academy-logos";
import { EventCard } from "@/components/cards";
import { publicRecords } from "@/lib/queries";
import { jsonLd, site } from "@/lib/utils";
import Link from "next/link";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ lang: string; slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  const a = await getAcademy(slug);
  return {
    ...academyMetadata(a, lang),
    alternates: {
      canonical: `${site()}/${lang}/okaz/academies/${slug}`,
      languages: {
        ar: `${site()}/ar/okaz/academies/${slug}`,
        en: `${site()}/en/okaz/academies/${slug}`,
      },
    },
  };
}
export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  const a = await getAcademy(slug),
    ar = lang === "ar",
    name = ar ? a.nameAr : a.nameEn;
  const events = (
    await publicRecords("event", {
      limit: 1000,
      from: new Date().toISOString(),
    })
  ).filter(
    (e) =>
      e.data.academyId === slug ||
      e.data.city === a.city ||
      e.data.city === a.cityEn,
  );
  const entry: MapEntry = {
    id: slug,
    title: name,
    city: ar ? a.city : a.cityEn,
    type: a.type,
    lat: a.lat,
    lng: a.lng,
    verified: a.coordVerified,
    country: ar ? a.country : a.countryEn,
    saudi: isSaudi(a.countryEn),
    href: `/${lang}/okaz/academies/${slug}`,
    description: ar ? a.descriptionAr : a.descriptionEn,
    logo: logoFor(slug)?.src,
  };
  const logo = logoFor(slug);
  const type = ar
    ? {
        language_academy: "مجمع لغوي",
        center: "مركز",
        institute: "معهد",
        union: "اتحاد",
        university: "جامعة",
        research: "مركز بحثي",
        tech: "تقنيات اللغة",
        award: "جائزة",
        conference: "مؤتمر",
      }[a.type]
    : a.type.replaceAll("_", " ");
  return (
    <div className="wrap page">
      <p className="muted">
        <Link href={`/${lang}/okaz`}>{ar ? "سوق عكاظ" : "Souq Okaz"}</Link> ←{" "}
        {ar ? a.city : a.cityEn}
      </p>
      <section className="academy-hero">
        {logo ? (
          <div className="artwork academy-logo">
            <img
              src={logo.src}
              alt={ar ? `شعار ${a.nameAr}` : `${a.nameEn} logo`}
            />
          </div>
        ) : (
          <Artwork title="ع" />
        )}
        <div>
          <span className="eyebrow">{type}</span>
          <h1>{name}</h1>
          {ar ? null : <p lang="ar">{a.nameAr}</p>}
          <p>
            {ar ? a.city : a.cityEn} · {ar ? a.country : a.countryEn}
          </p>
          {!a.coordVerified && (
            <span className="chip">
              {ar ? "إحداثيات المقر غير موثّقة" : "HQ coordinates not verified"}
            </span>
          )}
        </div>
      </section>
      <div className="academy-body">
        <section className="panel stack">
          <h2>{ar ? "عن المجمع" : "About the academy"}</h2>
          <p>{ar ? a.descriptionAr : a.descriptionEn}</p>
          {a.website && (
            <a
              className="button"
              href={a.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              {ar ? "الموقع الرسمي" : "Official website"} ↗
            </a>
          )}
          <details className="academy-sources" open>
            <summary>{ar ? "المصادر" : "Sources"}</summary>
            {a.sourceUrls.map((url, index) => (
              <p key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {index + 1}. {new URL(url).hostname} ↗
                </a>
              </p>
            ))}
          </details>
        </section>
        {hasCoordinates(a) ? (
          <MiniMap entries={[entry]} />
        ) : (
          <div className="empty">
            <span className="section-letter">ع</span>
            <h2>
              {ar ? "إحداثيات المقر غير موثّقة" : "HQ coordinates not verified"}
            </h2>
            <p>
              {ar
                ? "تظهر الخريطة عند توثيق إحداثيات المقر."
                : "A map will appear when the headquarters coordinates are verified."}
            </p>
          </div>
        )}
      </div>
      <section className="section">
        <h2>{ar ? "فعاليات ذات صلة" : "Related events"}</h2>
        {events.length ? (
          <div className="cards">
            {events.map((e) => (
              <EventCard event={e} lang={lang} key={e.id} />
            ))}
          </div>
        ) : (
          <p className="muted">
            {ar
              ? "لا توجد فعاليات قادمة مرتبطة بهذا المجمع أو المدينة."
              : "No upcoming events linked to this institution or city."}
          </p>
        )}
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Organization",
            name,
            alternateName: ar ? a.nameEn : a.nameAr,
            url: a.website || undefined,
            sameAs: a.sourceUrls,
            address: {
              "@type": "PostalAddress",
              addressLocality: ar ? a.city : a.cityEn,
              addressCountry: ar ? a.country : a.countryEn,
            },
            ...(hasCoordinates(a)
              ? {
                  geo: {
                    "@type": "GeoCoordinates",
                    latitude: a.lat,
                    longitude: a.lng,
                  },
                }
              : {}),
          }),
        }}
      />
    </div>
  );
}
