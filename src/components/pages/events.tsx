import { HeaderBand } from "@/components/design";
import { MapExplorer } from "@/components/map-view";
import { logoFor } from "@/lib/academy-logos";
import { db } from "@/db";
import { academies } from "@/db/schema";
import { isSaudi, type MapEntry } from "@/lib/academies";
import { dictionary, formatEventTitle, label, localized } from "@/i18n";
import { EventCard } from "@/components/cards";
import { Pagination } from "@/components/pagination";
import { publicRecords } from "@/lib/queries";
import { jsonLd } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const calendarMonth = /^\d{4}-\d{2}$/.test(p.month || "")
    ? p.month!
    : new Date().toISOString().slice(0, 7);
  const events = await publicRecords("event", {
    ...p,
    id: path[1],
    to: p.to
      ? p.to + "T23:59:59.999Z"
      : p.view === "calendar"
        ? new Date(
            Date.UTC(
              Number(calendarMonth.slice(0, 4)),
              Number(calendarMonth.slice(5, 7)),
              1,
            ) - 1,
          ).toISOString()
        : undefined,
    from:
      p.from ||
      (p.view === "calendar"
        ? calendarMonth + "-01"
        : path[1]
          ? undefined
          : new Date().toISOString()),
    limit: p.view === "calendar" ? 1000 : 24,
  });
  if (path[1]) {
    const original = events[0];
    const e = original && {
      ...original,
      data: localized(original.data as any, lang),
    };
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
          {dictionary(lang).ui52}
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "Event",
              name: formatEventTitle(String(e.data.title), lang),
              startDate: e.data.start,
              endDate: e.data.end,
              description: e.data.description,
              url: e.data.url,
              eventAttendanceMode:
                e.data.imported &&
                !e.data.online &&
                !e.data.city &&
                !e.data.country
                  ? undefined
                  : e.data.online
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
  const institutions = await db.select().from(academies);
  const entries: MapEntry[] = [
    ...institutions.map((a) => ({
      id: a.slug,
      title: lang === "ar" ? a.nameAr : a.nameEn,
      city: lang === "ar" ? a.city : a.cityEn,
      type: a.type,
      lat: a.lat,
      lng: a.lng,
      verified: a.coordVerified,
      country: lang === "ar" ? a.country : a.countryEn,
      saudi: isSaudi(a.countryEn),
      logo: logoFor(a.slug)?.src,
      href: `/${lang}/okaz/academies/${a.slug}`,
      description: lang === "ar" ? a.descriptionAr : a.descriptionEn,
    })),
    ...events.map((e) => {
      const data = localized(e.data as any, lang);
      // Fall back to the academy HQ pin only for events held at the academy
      // itself (in person, no own venue or city); an off-site or online event
      // without published venue coordinates gets no pin.
      const academy =
        !e.data.venue && !e.data.city && !e.data.online
          ? institutions.find((a) => a.slug === e.data.academyId)
          : undefined;
      const owner = institutions.find((a) => a.slug === e.data.academyId);
      return {
        id: e.id,
        title: formatEventTitle(String(data.title), lang),
        city: String(data.city || ""),
        type: String(data.eventType || "conference"),
        lat: e.data.lat ?? academy?.lat ?? null,
        lng: e.data.lng ?? academy?.lng ?? null,
        verified:
          (e.data.lat != null && e.data.lng != null) ||
          !!academy?.coordVerified,
        saudi:
          isSaudi(owner?.countryEn) || isSaudi(String(e.data.country || "")),
        href: `/${lang}/okaz/${e.id}`,
        description: String(data.description),
        date: String(data.start),
        online: !!data.online,
        imported: !!data.imported,
        example: !!data.isExample,
        sourceUrl: String(data.sourceUrl || data.url),
      };
    }),
  ];
  return (
    <div className="wrap page okaz-page">
      <HeaderBand
        title={d.events}
        subtitle={d.eventsSubtitle}
        image="okaz"
        letter="ع"
      />
      <div className="section-heading">
        <div>
          <h2>
            {lang === "ar" ? "العربية تجمعنا" : "Arabic brings us together"}
          </h2>
          <p className="muted">
            {lang === "ar"
              ? "اكتشف المجامع اللغوية ومواعيد مجتمع اللغة."
              : "Discover language academies and the community calendar."}
          </p>
        </div>
      </div>
      <p className="muted">{d.deadlineNote}</p>
      <MapExplorer entries={entries} lang={lang} />
    </div>
  );
}
