"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import {
  ksaFocusBounds,
  RIYADH,
  type MapEntry,
  type Position,
} from "@/lib/academies";
// leaflet.markercluster is a UMD plugin that extends the global `L`.
let clusterPlugin: Promise<unknown> | undefined;
function loadClusterPlugin() {
  (window as unknown as { L: typeof L }).L = L;
  return (clusterPlugin ??= import("leaflet.markercluster"));
}
export default function OkazMap({
  entries,
  active,
  position,
}: {
  entries: MapEntry[];
  active?: string;
  position?: Position;
}) {
  const root = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    group = useRef<L.MarkerClusterGroup | null>(null),
    markers = useRef<Map<string, L.Marker>>(new Map());
  useEffect(() => {
    if (!root.current) return;
    const m = L.map(root.current, {
      maxZoom: 19,
      zoomSnap: 0.25,
      scrollWheelZoom: false,
    }).setView([RIYADH.lat, RIYADH.lng], 4);
    m.attributionControl.setPrefix(false);
    map.current = m;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      referrerPolicy: false,
      keepBuffer: 1,
    }).addTo(m);
    return () => {
      m.remove();
      map.current = null;
      group.current = null;
    };
  }, []);
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    const bounds = ksaFocusBounds(entries);
    const ar = document.documentElement.lang !== "en";
    loadClusterPlugin().then(() => {
      if (cancelled || map.current !== m) return;
      group.current?.remove();
      markers.current.clear();
      // Nearby markers merge into a numbered badge; clicking it zooms in, and
      // markers sharing the exact same spot fan out (spiderfy) so each is clickable.
      const cluster = L.markerClusterGroup({
        maxClusterRadius: 44,
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        spiderfyDistanceMultiplier: 1.6,
        spiderLegPolylineOptions: { weight: 2, color: "#6c4bff", opacity: 0.7 },
        zoomToBoundsOnClick: false,
        iconCreateFunction: (c) => {
          const children = c.getAllChildMarkers();
          const n = children.length;
          const ksa = children.some((k) =>
            (k.options.icon?.options.className || "").includes("ksa-marker"),
          );
          const label = ar
            ? `${n} مواقع هنا، اضغط للعرض`
            : `${n} places here, tap to show`;
          return L.divIcon({
            className: `ornament-marker cluster-marker ${ksa ? "ksa-marker" : ""}`,
            html: `<span role="button" aria-label="${label}" title="${label}"><b>${n.toLocaleString(ar ? "ar-SA-u-nu-latn" : "en")}</b><i>ع</i></span>`,
            iconSize: [46, 46],
            iconAnchor: [23, 23],
          });
        },
      });
      // Zoom into a cluster, unless its places are (nearly) at the same spot:
      // zooming would never split them, so fan them out right away.
      cluster.on("clusterclick", (ev) => {
        const c = (ev as unknown as { layer: L.MarkerCluster }).layer;
        const target = m.getBoundsZoom(c.getBounds(), false, L.point(96, 96));
        // Spiderfy when zooming cannot separate them (same spot, or already
        // as close as this screen allows); otherwise zoom in to split them.
        if (target >= 16 || target <= m.getZoom() || m.getZoom() >= 15)
          c.spiderfy();
        // Extra top padding keeps the split markers clear of the map legend.
        else
          c.zoomToBounds({
            paddingTopLeft: [48, 96],
            paddingBottomRight: [48, 48],
          });
      });
      group.current = cluster;
      entries
        .filter((e) => e.verified && e.lat !== null && e.lng !== null)
        .forEach((e) => {
          const point: [number, number] = [e.lat!, e.lng!];

          const event = !!e.date;
          const marker = L.marker(point, {
            icon: L.divIcon({
              className: `ornament-marker ${event ? "event-marker" : ""} ${e.saudi ? "ksa-marker" : ""}`,
              html: `<span>${event ? "◷" : "ع"}</span>`,
              iconSize: [38, 45],
              iconAnchor: [19, 44],
            }),
          });
          cluster.addLayer(marker);
          const popup = document.createElement("div");
          popup.className = "map-popup";
          const link = document.createElement("a");
          link.href = e.href;
          link.textContent = e.title;
          const city = document.createElement("p");
          city.textContent = e.country ? `${e.city} · ${e.country}` : e.city;
          popup.append(link, city);
          marker.bindPopup(popup);
          markers.current.set(e.id, marker);
        });
      m.addLayer(cluster);
      const fit = () => {
        m.invalidateSize({ pan: false });
        if (bounds && !position)
          m.fitBounds(bounds, {
            padding: [12, 12],
            maxZoom: 11,
            animate: false,
          });
      };
      fit();
      observer = new ResizeObserver(fit);
      if (root.current) observer.observe(root.current);
    });
    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [entries, position]);
  useEffect(() => {
    // Highlight the marker, or the cluster badge currently containing it.
    document
      .querySelectorAll(".leaflet-map .cluster-marker.highlighted")
      .forEach((el) => el.classList.remove("highlighted"));
    markers.current.forEach((marker, id) => {
      const shown =
        (group.current?.getVisibleParent(marker) as L.Marker | null) || marker;
      if (id === active) shown.getElement()?.classList.add("highlighted");
      else marker.getElement()?.classList.remove("highlighted");
    });
  }, [active]);
  useEffect(() => {
    if (position)
      map.current?.flyTo([position.lat, position.lng], 10, {
        animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
  }, [position]);
  return <div ref={root} className="leaflet-map" aria-label="OpenStreetMap" />;
}
