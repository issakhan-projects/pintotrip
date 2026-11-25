"use client";

import { useI18n } from "@/i18n";
import { cx } from "@/lib/utils";
import type { LocationStatus } from "@/types/location";

const LEGEND_ITEMS = [
  {
    status: "visited" as const,
    key: "visited" as const,
    color: "#16A34A",
    countKey: "visited" as const,
  },
  {
    status: "planned" as const,
    key: "planned" as const,
    color: "#2563EB",
    countKey: "planned" as const,
  },
  {
    status: "want_to_visit" as const,
    key: "wantToVisit" as const,
    color: "#CA8A04",
    countKey: "wantToVisit" as const,
  },
];

export type MapStatusFilter = Record<
  "visited" | "planned" | "want_to_visit",
  boolean
>;

export const DEFAULT_MAP_STATUS_FILTER: MapStatusFilter = {
  visited: true,
  planned: true,
  want_to_visit: true,
};

export interface MapCityLegendCounts {
  visited: number;
  planned: number;
  wantToVisit: number;
}

interface MapCityLegendProps {
  counts: MapCityLegendCounts;
  filter: MapStatusFilter;
  onFilterChange: (next: MapStatusFilter) => void;
}

/**
 * Map status legend with checkboxes to show/hide pins & city highlights.
 */
export function MapCityLegend({
  counts,
  filter,
  onFilterChange,
}: MapCityLegendProps) {
  const { t } = useI18n();

  function toggle(status: keyof MapStatusFilter) {
    const next = { ...filter, [status]: !filter[status] };
    // Keep at least one status visible.
    if (!next.visited && !next.planned && !next.want_to_visit) return;
    onFilterChange(next);
  }

  return (
    <div
      className="pointer-events-auto absolute bottom-3 left-3 z-[5] rounded-lg bg-surface-elevated/95 px-3 py-2 text-xs text-text shadow-sm ring-1 ring-border backdrop-blur-sm sm:bottom-24"
      aria-label={t("map.legendAria")}
    >
      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-text-muted">
        {t("map.filterTitle")}
      </p>
      <ul className="flex flex-col gap-1.5">
        {LEGEND_ITEMS.map(({ status, key, color, countKey }) => {
          const checked = filter[status];
          const id = `map-status-${status}`;
          return (
            <li key={status}>
              <label
                htmlFor={id}
                className={cx(
                  "flex cursor-pointer items-center gap-2 rounded-md px-0.5 py-0.5 transition-opacity",
                  checked ? "opacity-100" : "opacity-55"
                )}
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(status)}
                  className="h-3.5 w-3.5 shrink-0 rounded border-border text-primary accent-primary focus:ring-primary/30"
                />
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden
                />
                <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                  <span>{t(`map.legend.${key}`)}</span>
                  <span className="tabular-nums text-text-muted">
                    {counts[countKey]}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function isStatusVisible(
  status: LocationStatus | undefined,
  filter: MapStatusFilter
): boolean {
  if (status === "visited") return filter.visited;
  if (status === "planned") return filter.planned;
  if (status === "want_to_visit") return filter.want_to_visit;
  // Cancelled / unknown: hide when filtering place pins.
  return false;
}
