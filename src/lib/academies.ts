import type { academies } from "../db/schema";
export type Academy = typeof academies.$inferSelect;
export type AcademySeed = typeof academies.$inferInsert;
export type Position = { lat: number; lng: number };
export function hasCoordinates(a: {
  lat: number | null;
  lng: number | null;
  coordVerified?: boolean;
}): a is { lat: number; lng: number; coordVerified?: boolean } {
  return (
    a.coordVerified !== false &&
    a.lat !== null &&
    a.lng !== null &&
    Number.isFinite(a.lat) &&
    Number.isFinite(a.lng) &&
    Math.abs(a.lat) <= 90 &&
    Math.abs(a.lng) <= 180
  );
}
export function haversine(a: Position, b: Position) {
  const rad = (v: number) => (v * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat),
    dLng = rad(b.lng - a.lng);
  const v =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(v), Math.sqrt(Math.max(0, 1 - v)));
}
export function sortNear<T extends { lat: number | null; lng: number | null }>(
  rows: T[],
  position: Position,
) {
  return [...rows].sort(
    (a, b) =>
      (hasCoordinates(a) ? haversine(position, a) : Infinity) -
      (hasCoordinates(b) ? haversine(position, b) : Infinity),
  );
}
export type MapEntry = {
  id: string;
  title: string;
  city: string;
  type: string;
  lat: number | null;
  lng: number | null;
  verified: boolean;
  href: string;
  description: string;
  date?: string;
  end?: string;
  online?: boolean;
  imported?: boolean;
  example?: boolean;
  sourceUrl?: string;
};
export function filterEntries(
  rows: MapEntry[],
  f: { city?: string; type?: string; from?: string; to?: string },
) {
  return rows.filter(
    (r) =>
      (!f.city || r.city === f.city) &&
      (!f.type || r.type === f.type) &&
      (!r.date ||
        ((!f.from || r.date.slice(0, 10) >= f.from) &&
          (!f.to || r.date.slice(0, 10) <= f.to))),
  );
}
export function requestPosition(
  geo: Pick<Geolocation, "getCurrentPosition"> | undefined,
): Promise<Position> {
  return new Promise((resolve, reject) => {
    if (!geo) {
      reject(new Error("unsupported"));
      return;
    }
    geo.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => reject(new Error("unavailable")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}
export function academyMetadata(a: AcademySeed, lang: string) {
  return {
    title: `${lang === "ar" ? a.nameAr : a.nameEn} | ${lang === "ar" ? "خدمات لغة الضاد" : "Dhad Hub"}`,
    description: lang === "ar" ? a.descriptionAr : a.descriptionEn,
  };
}

/** Leaflet south-west / north-east bounds from sourced, verified coordinates. */
export function verifiedBounds(
  entries: Pick<MapEntry, "lat" | "lng" | "verified">[],
): [[number, number], [number, number]] | null {
  const points = entries.filter((e) => e.verified && hasCoordinates(e));
  if (!points.length) return null;
  return [
    [
      Math.min(...points.map((p) => p.lat!)),
      Math.min(...points.map((p) => p.lng!)),
    ],
    [
      Math.max(...points.map((p) => p.lat!)),
      Math.max(...points.map((p) => p.lng!)),
    ],
  ];
}
