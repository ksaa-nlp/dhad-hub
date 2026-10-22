"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { useParams } from "next/navigation";
import { verifiedBounds, type MapEntry, type Position } from "@/lib/academies";
export default function OkazMap({
  entries,
  active,
  position,
}: {
  entries: MapEntry[];
  active?: string;
  position?: Position;
}) {
  const ar = useParams()?.lang !== "en";
  const root = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    markers = useRef<Map<string, L.Marker>>(new Map());
  useEffect(() => {
    if (!root.current) return;
    const m = L.map(root.current, {
      maxZoom: 19,
      zoomSnap: 0.25,
      scrollWheelZoom: false,
      zoomControl: false,
    }).setView([28, 23], 3);
    L.control
      .zoom(
        ar
          ? { zoomInTitle: "تكبير", zoomOutTitle: "تصغير" }
          : { zoomInTitle: "Zoom in", zoomOutTitle: "Zoom out" },
      )
      .addTo(m);
    m.attributionControl.setPrefix(false);
    map.current = m;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        ar
          ? '© <a href="https://www.openstreetmap.org/copyright">مساهمو OpenStreetMap</a>'
          : '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      referrerPolicy: false,
      keepBuffer: 1,
    }).addTo(m);
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((marker) => marker.remove());
    markers.current.clear();
    const bounds = verifiedBounds(entries);
    entries
      .filter((e) => e.verified && e.lat !== null && e.lng !== null)
      .forEach((e) => {
        const point: [number, number] = [e.lat!, e.lng!];

        const event = !!e.date;
        const marker = L.marker(point, {
          icon: L.divIcon({
            className: `ornament-marker ${event ? "event-marker" : ""}`,
            html: `<span>${event ? "◷" : "ع"}</span>`,
            iconSize: [38, 45],
            iconAnchor: [19, 44],
          }),
        }).addTo(m);
        const popup = document.createElement("div");
        popup.className = "map-popup";
        const link = document.createElement("a");
        link.href = e.href;
        link.textContent = e.title;
        const city = document.createElement("p");
        city.textContent = e.city;
        popup.append(link, city);
        marker.bindPopup(popup);
        markers.current.set(e.id, marker);
      });
    const fit = () => {
      m.invalidateSize({ pan: false });
      if (bounds && !position)
        m.fitBounds(bounds, { padding: [35, 35], maxZoom: 12, animate: false });
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, [entries, position]);
  useEffect(() => {
    markers.current.forEach((marker, id) =>
      marker.getElement()?.classList.toggle("highlighted", id === active),
    );
  }, [active]);
  useEffect(() => {
    if (position)
      map.current?.flyTo([position.lat, position.lng], 10, {
        animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
  }, [position]);
  return <div ref={root} className="leaflet-map" aria-label={ar ? "خريطة" : "OpenStreetMap"} />;
}
