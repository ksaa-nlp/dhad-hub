"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  filterEntries,
  requestPosition,
  sortNear,
  type MapEntry,
  type Position,
} from "@/lib/academies";
const Map = dynamic(() => import("./okaz-map"), {
  ssr: false,
  loading: () => <div className="map-loading skeleton" />,
});
export function Attribution({ lang = "ar" }: { lang?: string }) {
  return (
    <span className="osm-attribution">
      ©{" "}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
      >
        {lang === "ar" ? "مساهمو OpenStreetMap" : "OpenStreetMap contributors"}
      </a>
    </span>
  );
}
export function MiniMap({ entries }: { entries: MapEntry[] }) {
  return (
    <div className="mini-map">
      <Map entries={entries} />
      <Attribution lang={useParams()?.lang === "en" ? "en" : "ar"} />
    </div>
  );
}
const labels: Record<string, [string, string]> = {
  language_academy: ["مجمع لغوي", "Language academy"],
  union: ["اتحاد", "Union"],
  center: ["مركز", "Center"],
  institute: ["معهد", "Institute"],
  conference: ["مؤتمر", "Conference"],
  workshop: ["ورشة", "Workshop"],
  meetup: ["لقاء", "Meetup"],
  webinar: ["ندوة عبر الإنترنت", "Webinar"],
  expo: ["معرض", "Expo"],
};
export function MapExplorer({
  entries,
  lang,
}: {
  entries: MapEntry[];
  lang: string;
}) {
  const ar = lang === "ar";
  const [city, setCity] = useState(""),
    [type, setType] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [active, setActive] = useState(""),
    [position, setPosition] = useState<Position>(),
    [message, setMessage] = useState(""),
    [view, setView] = useState("map");
  const filtered = useMemo(() => {
    const result = filterEntries(entries, { city, type, from, to });
    return position ? sortNear(result, position) : result;
  }, [entries, city, type, from, to, position]);
  return (
    <section className="map-explorer">
      <div className="explorer-toolbar">
        <label>
          {ar ? "المدينة" : "City"}
          <select
            aria-label={ar ? "المدينة" : "City"}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">{ar ? "كل المدن" : "All cities"}</option>
            {[...new Set(entries.map((e) => e.city).filter(Boolean))]
              .sort()
              .map((c) => (
                <option key={c}>{c}</option>
              ))}
          </select>
        </label>
        <label>
          {ar ? "النوع" : "Type"}
          <select
            aria-label={ar ? "النوع" : "Type"}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">{ar ? "كل الأنواع" : "All types"}</option>
            {[...new Set(entries.map((e) => e.type))].map((t) => (
              <option value={t} key={t}>
                {labels[t]?.[ar ? 0 : 1] || t}
              </option>
            ))}
          </select>
        </label>
        <label>
          {ar ? "من" : "From"}
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          {ar ? "إلى" : "To"}
          <input
            type="date"
            value={to}
            min={from}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <button
          onClick={async () => {
            setMessage(ar ? "جارٍ تحديد موقعك…" : "Finding your location…");
            try {
              const p = await requestPosition(navigator.geolocation);
              setPosition(p);
              setMessage(
                ar
                  ? "الترتيب حسب المسافة؛ موقعك يبقى في جهازك."
                  : "Sorted by distance; your location stays on your device.",
              );
            } catch {
              setMessage(
                ar
                  ? "تعذّر تحديد موقعك. يمكنك اختيار المدينة؛ بقي العرض الافتراضي."
                  : "Location unavailable. Choose a city; the default view is preserved.",
              );
            }
          }}
        >
          {ar ? "قريب مني" : "Near me"} ◎
        </button>
      </div>
      <div className="chips explorer-chips">
        <button className="chip" onClick={() => setType("")}>
          {ar ? "الكل" : "All"}
        </button>
        {["language_academy", "union", "conference", "workshop"].map((t) => (
          <button
            className={`chip ${type === t ? "selected" : ""}`}
            key={t}
            onClick={() => setType(type === t ? "" : t)}
          >
            {labels[t][ar ? 0 : 1]}
          </button>
        ))}
        <span>
          {filtered.length} {ar ? "نتيجة" : "results"}
        </span>
      </div>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      <div className="mobile-map-tabs">
        <button aria-pressed={view === "map"} onClick={() => setView("map")}>
          {ar ? "الخريطة" : "Map"}
        </button>
        <button aria-pressed={view === "list"} onClick={() => setView("list")}>
          {ar ? "القائمة" : "List"}
        </button>
      </div>
      <div className={`map-split showing-${view}`}>
        <div className="map-list">
          {filtered.map((e) => (
            <article
              className={`place-row ${e.date ? "event-row" : ""}`}
              key={e.id}
              onMouseEnter={() => setActive(e.id)}
              onMouseLeave={() => setActive("")}
              onFocus={() => setActive(e.id)}
            >
              <div className="place-glyph">
                {e.date ? (
                  <>
                    <b>{e.date.slice(8, 10)}</b>
                    <small>{e.date.slice(0, 7)}</small>
                  </>
                ) : (
                  "ع"
                )}
              </div>
              <div>
                <span className="place-type">
                  {labels[e.type]?.[ar ? 0 : 1] || e.type}
                </span>
                <h3>
                  <a href={e.href}>{e.title}</a>
                </h3>
                <p>
                  {e.city || (ar ? "الموقع غير محدد" : "Location unspecified")}
                  {e.online ? ` · ${ar ? "عبر الإنترنت" : "Online"}` : ""}
                </p>
                <p className="place-description">{e.description}</p>
                <div className="chips">
                  {!e.verified && (
                    <span className="chip">
                      {ar ? "الموقع غير موثّق" : "Location not verified"}
                    </span>
                  )}
                  {e.example && (
                    <span className="chip">
                      {ar ? "مثال توضيحي" : "UI example"}
                    </span>
                  )}
                  {e.imported && (
                    <a className="chip badge" href={e.sourceUrl}>
                      {ar ? "مستورد تلقائيًا" : "Auto-imported"} ↗
                    </a>
                  )}
                  {position && e.lat !== null && e.lng !== null && (
                    <span className="chip">
                      {Math.round(awaitDistance(position, e))} km
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
          {!filtered.length && (
            <div className="empty">
              ن ·{" "}
              {ar
                ? "لا توجد نتائج لهذه المرشحات"
                : "No results for these filters"}
            </div>
          )}
        </div>
        <div className="map-pane">
          <Map entries={filtered} active={active} position={position} />
          <Attribution lang={lang} />
          <div className="map-legend">
            <span>ع {ar ? "المجامع" : "Academies"}</span>
            <span>◷ {ar ? "الفعاليات" : "Events"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
import { haversine } from "@/lib/academies";
function awaitDistance(p: Position, e: MapEntry) {
  return haversine(p, { lat: e.lat!, lng: e.lng! });
}
