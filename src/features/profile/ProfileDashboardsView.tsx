"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import type { SavedLocation } from "@/hooks/useLocations";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { groupLocationsByCountryCity } from "@/features/places/groupLocations";
import { evaluateRank, RanksView } from "@/features/ranks";
import type { RankProgress } from "@/features/ranks";
import type { SavedFavoriteCity } from "@/hooks/useFavoriteCities";
import { useI18n } from "@/i18n";
import {
  ensureCompleteLocations,
  getLocationsCache,
  subscribeLocationsCache,
} from "@/services/locations";
import type { TripPlannerDoc } from "@/types/trip-planner";
import type { UserProfile } from "@/types/user";
import {
  PLACE_CATEGORY_LABELS,
  type PlaceCategory,
} from "@/types/trip-plan";
import type { LocationStatus } from "@/types/location";

function activeCachedLocations(userId: string): SavedLocation[] {
  const items = getLocationsCache(userId)?.items ?? [];
  return items.filter((place) => place.deleted !== true);
}

const CHART_PALETTE = [
  "#42005E",
  "#7A3D9E",
  "#0D9488",
  "#CA8A04",
  "#2563EB",
  "#DB2777",
  "#15803D",
  "#B45309",
  "#4F46E5",
  "#0891B2",
] as const;

const STATUS_ORDER = ["visited", "planned", "want_to_visit"] as const;
type DashboardStatus = (typeof STATUS_ORDER)[number];

/** Hex only — avoid `var(--color-*)` colliding with ChartStyle `--color-{key}`. */
const STATUS_COLORS: Record<DashboardStatus, string> = {
  visited: "#16A34A",
  planned: "#2563EB",
  want_to_visit: "#CA8A04",
};

const STATUS_LABEL_KEY: Record<DashboardStatus, string> = {
  visited: "status.visited",
  planned: "status.planned",
  want_to_visit: "status.wantToVisit",
};

function isDashboardStatus(status: LocationStatus): status is DashboardStatus {
  return (
    status === "visited" ||
    status === "planned" ||
    status === "want_to_visit"
  );
}

interface ProfileDashboardsViewProps {
  userId: string;
  trips: TripPlannerDoc[];
  favoriteCities: SavedFavoriteCity[];
  profile: UserProfile | null | undefined;
  /** Fallback while cache is still warming. */
  rankProgressFallback: RankProgress;
  onExploreMap: () => void;
}

export function ProfileDashboardsView({
  userId,
  trips,
  favoriteCities,
  profile,
  rankProgressFallback,
  onExploreMap,
}: ProfileDashboardsViewProps) {
  const { t } = useI18n();
  const [locations, setLocations] = useState<SavedLocation[]>(() =>
    activeCachedLocations(userId)
  );
  const [cacheReady, setCacheReady] = useState(
    () => getLocationsCache(userId)?.complete === true
  );

  useEffect(() => {
    setLocations(activeCachedLocations(userId));
    setCacheReady(getLocationsCache(userId)?.complete === true);

    const unsub = subscribeLocationsCache(userId, (state) => {
      if (!state) return;
      setLocations(state.items.filter((place) => place.deleted !== true));
      if (state.complete) setCacheReady(true);
    });

    let cancelled = false;
    void ensureCompleteLocations(userId)
      .then((state) => {
        if (cancelled) return;
        setLocations(state.items.filter((place) => place.deleted !== true));
        setCacheReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLocations(activeCachedLocations(userId));
        setCacheReady(true);
      });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [userId]);

  const rankProgress = useMemo(
    () =>
      cacheReady
        ? evaluateRank({
            locations,
            trips,
            favoriteCities,
            profile,
          })
        : rankProgressFallback,
    [
      cacheReady,
      locations,
      trips,
      favoriteCities,
      profile,
      rankProgressFallback,
    ]
  );

  const countryData = useMemo(() => {
    return groupLocationsByCountryCity(locations)
      .map((country) => ({
        countryId: country.countryId,
        country: country.countryName,
        places: country.total,
        fill: CHART_PALETTE[0],
      }))
      .sort((a, b) => b.places - a.places)
      .map((row, index) => ({
        ...row,
        fill: CHART_PALETTE[index % CHART_PALETTE.length],
      }));
  }, [locations]);

  const countryChartHeight = Math.max(220, countryData.length * 28 + 24);

  const typeData = useMemo(() => {
    const counts = new Map<PlaceCategory | "uncategorized", number>();
    for (const place of locations) {
      const key = place.category ?? "uncategorized";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([key, places], index) => ({
        type: key,
        label:
          key === "uncategorized"
            ? t("profile.dashboard.uncategorized")
            : (PLACE_CATEGORY_LABELS[key] ?? key),
        places,
        fill: CHART_PALETTE[index % CHART_PALETTE.length],
      }))
      .sort((a, b) => b.places - a.places);
  }, [locations, t]);

  const statusCounts = useMemo(() => {
    const counts: Record<DashboardStatus, number> = {
      visited: 0,
      planned: 0,
      want_to_visit: 0,
    };
    for (const place of locations) {
      if (isDashboardStatus(place.status)) {
        counts[place.status] += 1;
      }
    }
    return counts;
  }, [locations]);

  const statusData = useMemo(
    () =>
      STATUS_ORDER.map((status) => ({
        status,
        label: t(STATUS_LABEL_KEY[status]),
        count: statusCounts[status],
        fill: STATUS_COLORS[status],
      })).filter((row) => row.count > 0),
    [statusCounts, t]
  );

  const statusTotal = useMemo(
    () =>
      statusCounts.visited +
      statusCounts.planned +
      statusCounts.want_to_visit,
    [statusCounts]
  );

  const countryConfig = useMemo(
    () =>
      ({
        places: { label: t("profile.dashboard.places"), color: "var(--chart-1)" },
        ...Object.fromEntries(
          countryData.map((row) => [
            row.countryId,
            { label: row.country, color: row.fill },
          ])
        ),
      }) satisfies ChartConfig,
    [countryData, t]
  );

  const typeConfig = useMemo(
    () =>
      ({
        places: { label: t("profile.dashboard.places"), color: "var(--chart-2)" },
        ...Object.fromEntries(
          typeData.map((row) => [
            row.type,
            { label: row.label, color: row.fill },
          ])
        ),
      }) satisfies ChartConfig,
    [typeData, t]
  );

  const statusConfig = useMemo(
    () =>
      ({
        count: { label: t("profile.dashboard.places") },
        visited: {
          label: t("status.visited"),
          color: STATUS_COLORS.visited,
        },
        planned: {
          label: t("status.planned"),
          color: STATUS_COLORS.planned,
        },
        want_to_visit: {
          label: t("status.wantToVisit"),
          color: STATUS_COLORS.want_to_visit,
        },
      }) satisfies ChartConfig,
    [t]
  );

  if (!cacheReady && locations.length === 0) {
    return (
      <div className="space-y-4">
        <RanksView progress={rankProgress} />
        <div className="animate-pulse space-y-3 rounded-2xl border border-border bg-surface-elevated p-4">
          <div className="h-4 w-32 rounded bg-surface" />
          <div className="h-40 rounded-xl bg-surface" />
        </div>
      </div>
    );
  }

  if (cacheReady && locations.length === 0) {
    return (
      <div className="space-y-4">
        <RanksView progress={rankProgress} />
        <div className="rounded-2xl border border-border bg-surface-elevated px-5 py-10 text-center">
          <p className="text-sm font-medium text-text">
            {t("profile.dashboard.emptyTitle")}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            {t("profile.dashboard.emptyBody")}
          </p>
          <button
            type="button"
            onClick={onExploreMap}
            className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white"
          >
            {t("profile.exploreMap")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <RanksView progress={rankProgress} />

      <ChartCard
        title={t("profile.dashboard.countriesTitle")}
        description={t("profile.dashboard.countriesDesc")}
      >
        {countryData.length === 0 ? (
          <EmptyChartHint />
        ) : (
          <div className="max-h-[420px] overflow-y-auto">
            <ChartContainer
              config={countryConfig}
              className="aspect-auto w-full"
              style={{ height: countryChartHeight }}
            >
              <BarChart
                accessibilityLayer
                data={countryData}
                layout="vertical"
                margin={{ left: 8, right: 12, top: 4, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} />
                <YAxis
                  dataKey="country"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={96}
                  interval={0}
                  tick={{ fontSize: 11 }}
                />
                <XAxis type="number" hide />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="places" radius={6}>
                  {countryData.map((row) => (
                    <Cell key={row.countryId} fill={row.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title={t("profile.dashboard.typesTitle")}
        description={t("profile.dashboard.typesDesc")}
      >
        {typeData.length === 0 ? (
          <EmptyChartHint />
        ) : (
          <ChartContainer
            config={typeConfig}
            className="aspect-auto h-[240px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={typeData}
              margin={{ left: 4, right: 8, top: 8, bottom: 4 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={0}
                angle={typeData.length > 6 ? -32 : 0}
                textAnchor={typeData.length > 6 ? "end" : "middle"}
                height={typeData.length > 6 ? 56 : 28}
                tick={{ fontSize: 10 }}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel nameKey="type" />}
              />
              <Bar dataKey="places" radius={6}>
                {typeData.map((row) => (
                  <Cell key={row.type} fill={row.fill} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </ChartCard>

      <ChartCard
        title={t("profile.dashboard.statusTitle")}
        description={t("profile.dashboard.statusDesc")}
      >
        {statusTotal === 0 ? (
          <EmptyChartHint />
        ) : (
          <div className="space-y-4">
            <ChartContainer
              config={statusConfig}
              className="aspect-auto mx-auto h-[200px] w-full max-w-sm"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      nameKey="status"
                      labelKey="label"
                      hideLabel
                    />
                  }
                />
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={52}
                  outerRadius={78}
                  stroke="var(--color-surface-elevated)"
                  strokeWidth={3}
                >
                  {statusData.map((row) => (
                    <Cell key={row.status} fill={row.fill} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (
                        !viewBox ||
                        !("cx" in viewBox) ||
                        !("cy" in viewBox)
                      ) {
                        return null;
                      }
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-text text-2xl font-bold"
                          >
                            {statusTotal}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy ?? 0) + 18}
                            className="fill-text-secondary text-[11px]"
                          >
                            {t("profile.dashboard.places")}
                          </tspan>
                        </text>
                      );
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>

            <ul className="grid gap-2">
              {STATUS_ORDER.map((status) => (
                <li
                  key={status}
                  className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3 py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[status] }}
                      aria-hidden
                    />
                    <span className="truncate text-sm text-text">
                      {t(STATUS_LABEL_KEY[status])}
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-text">
                    {statusCounts[status]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface-elevated p-4 shadow-sm">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-text">{title}</h3>
        <p className="mt-0.5 text-xs text-text-secondary">{description}</p>
      </div>
      {children}
    </section>
  );
}

function EmptyChartHint() {
  const { t } = useI18n();
  return (
    <p className="py-8 text-center text-xs text-text-muted">
      {t("profile.dashboard.noData")}
    </p>
  );
}
