"use client";
import { useState } from "react";

export function ItemPanels({
  labels,
  overview,
  specs,
  related,
}: {
  labels: { overview: string; specs: string; related: string };
  overview: React.ReactNode;
  specs: React.ReactNode;
  related: React.ReactNode;
}) {
  const [tab, setTab] = useState<"overview" | "specs" | "related">("overview");
  const tabs = [
    ["overview", labels.overview],
    ["specs", labels.specs],
    ["related", labels.related],
  ] as const;
  return (
    <div className="item-panels">
      <div className="tabs" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={`detail-grid item-body is-${tab}`}>
        {tab === "overview" && (
          <div
            className="item-main"
            id="panel-overview"
            role="tabpanel"
            aria-labelledby="tab-overview"
          >
            {overview}
          </div>
        )}
        {tab === "related" && (
          <div
            className="item-main"
            id="panel-related"
            role="tabpanel"
            aria-labelledby="tab-related"
          >
            {related}
          </div>
        )}
        {(tab === "overview" || tab === "specs") && (
          <div
            className={tab === "specs" ? "item-stats-wide" : "item-stats-slot"}
            id={tab === "specs" ? "panel-specs" : undefined}
            role={tab === "specs" ? "tabpanel" : undefined}
            aria-labelledby={tab === "specs" ? "tab-specs" : undefined}
          >
            {specs}
          </div>
        )}
      </div>
    </div>
  );
}
