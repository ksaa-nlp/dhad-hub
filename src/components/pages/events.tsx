import { dictionary, label, localized } from "@/i18n";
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
    from: p.from || (p.view === "calendar" ? calendarMonth + "-01" : path[1] ? undefined : new Date().toISOString()),
    limit: p.view === "calendar" ? 1000 : 24,
  });
  if (path[1]) {
    const original = events[0];
    const e = original && { ...original, data: localized(original.data as any, lang) };
    if (!e) notFound();
    return (
      <div className="wrap page narrow">
        <EventCard event={e} lang={lang} />
        <p>{String(e.data.description)}</p>
        <a
          className="button"
          href={String(e.data.url)}
          rel="noopener noreferrer"
        >{dictionary(lang).ui52}</a>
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
              eventAttendanceMode: e.data.imported && !e.data.online && !e.data.city && !e.data.country ? undefined : e.data.online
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
      <h1>{d.events}</h1><p className="muted">{d.eventsSubtitle}</p>
      <div className="tabs">
        <Link href="?view=list">{dictionary(lang).ui53}</Link>
        <Link href="?view=calendar">{dictionary(lang).ui54}</Link>
      </div>
      <p className="muted">{d.deadlineNote}</p>
      <details className="event-filters"><summary>{d.filter}</summary><form className="filters">
        <input type="hidden" name="view" value={p.view || "list"} />
        <select name="type" defaultValue={p.type}>
          <option value="">{dictionary(lang).ui55}</option>
          {["conference", "expo", "meetup", "workshop", "webinar"].map((t) => (
            <option key={t} value={t}>{label(t,lang)}</option>
          ))}
        </select>
        <select name="mode" defaultValue={p.mode}>
          <option value="">{dictionary(lang).ui56}</option>
          <option value="online">{d.online}</option>
          <option value="in-person">{d.inPerson}</option>
        </select>
        <input
          name="country"
          placeholder={dictionary(lang).ui50}
          defaultValue={p.country}
          aria-label="Country"
        />
        <input
          name="city"
          placeholder={dictionary(lang).ui51}
          defaultValue={p.city}
          aria-label="City"
        />
        <label>{dictionary(lang).ui57}<input type="date" name="from" defaultValue={p.from} />
        </label>
        <label>{dictionary(lang).ui58}<input type="date" name="to" defaultValue={p.to} />
        </label>
        <label>{dictionary(lang).ui59}<input type="month" name="month" defaultValue={month} />
        </label>
        <button>{dictionary(lang).ui60}</button>
      </form></details>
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
                  <Link key={e.id} href={`/${lang}/jahiz/${e.id}`}>
                    {localized(e.data as any, lang).title}
                    {e.data.isExample ? ` (${d.example})` : ""}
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
      <Pagination lang={lang} query={p} more={events.length === 24} />
    </div>
  );
}
