"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  LabelList,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import type { SavedLocation } from "@/hooks/useLocations";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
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

const STATUS_ORDER = ["visited", "planned", "want_to_visit"] as const;
type DashboardStatus = (typeof STATUS_ORDER)[number];

/** Prefer `--chart-*` tokens (not `--color-*`) so ChartStyle key vars stay unique. */
const STATUS_COLORS: Record<DashboardStatus, string> = {
  visited: "var(--chart-1)",
  planned: "var(--chart-2)",
  want_to_visit: "var(--chart-3)",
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

function locationCreatedAt(place: SavedLocation): Date | null {
  const ts = place.createdAt as
    | { toDate?: () => Date; toMillis?: () => number }
    | null
    | undefined;
  if (!ts) return null;
  if (typeof ts.toDate === "function") {
    try {
      return ts.toDate();
    } catch {
      return null;
    }
  }
  if (typeof ts.toMillis === "function") {
    try {
      return new Date(ts.toMillis());
    } catch {
      return null;
    }
  }
  return null;
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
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
  const { t, locale } = useI18n();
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
      .map((country) => {
        const counts: Record<DashboardStatus, number> = {
          visited: 0,
          planned: 0,
          want_to_visit: 0,
        };
        for (const city of country.cities) {
          for (const place of city.places) {
            if (isDashboardStatus(place.status)) {
              counts[place.status] += 1;
            }
          }
        }
        return {
          countryId: country.countryId,
          country: country.countryName,
          places: country.total,
          ...counts,
        };
      })
      .filter((row) => row.places > 0)
      .sort((a, b) => b.places - a.places);
  }, [locations]);

  const countryChartHeight = Math.max(260, countryData.length * 32 + 48);

  const typeData = useMemo(() => {
    const counts = new Map<PlaceCategory | "uncategorized", number>();
    for (const place of locations) {
      const key = place.category ?? "uncategorized";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([key, places]) => ({
        type: key,
        label:
          key === "uncategorized"
            ? t("profile.dashboard.uncategorized")
            : (PLACE_CATEGORY_LABELS[key] ?? key),
        places,
      }))
      .sort((a, b) => b.places - a.places);
  }, [locations, t]);

  const monthData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const place of locations) {
      const date = locationCreatedAt(place);
      if (!date || Number.isNaN(date.getTime())) continue;
      const key = monthKey(date);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const keys = Array.from(counts.keys()).sort();
    const recentKeys = keys.slice(-6);
    const intlLocale = locale === "kz" ? "kk" : locale;
    const formatter = new Intl.DateTimeFormat(intlLocale, {
      month: "short",
      year: "2-digit",
    });

    return recentKeys.map((key) => {
      const [year, month] = key.split("-").map(Number);
      const date = new Date(year, (month ?? 1) - 1, 1);
      return {
        monthKey: key,
        month: formatter.format(date),
        places: counts.get(key) ?? 0,
      };
    });
  }, [locations, locale]);

  const monthChartHeight = Math.max(200, monthData.length * 36 + 16);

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
        visited: {
          label: t("status.visited"),
          color: "var(--chart-1)",
        },
        planned: {
          label: t("status.planned"),
          color: "var(--chart-2)",
        },
        want_to_visit: {
          label: t("status.wantToVisit"),
          color: "var(--chart-3)",
        },
      }) satisfies ChartConfig,
    [t]
  );

  const typeConfig = useMemo(
    () =>
      ({
        places: {
          label: t("profile.dashboard.places"),
          color: "var(--chart-2)",
        },
      }) satisfies ChartConfig,
    [t]
  );

  const monthConfig = useMemo(
    () =>
      ({
        places: {
          label: t("profile.dashboard.places"),
          color: "var(--chart-3)",
        },
        label: {
          color: "var(--color-surface-elevated)",
        },
      }) satisfies ChartConfig,
    [t]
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
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="visited"
                  stackId="a"
                  fill="var(--color-visited)"
                  radius={[4, 0, 0, 4]}
                />
                <Bar
                  dataKey="planned"
                  stackId="a"
                  fill="var(--color-planned)"
                  radius={0}
                />
                <Bar
                  dataKey="want_to_visit"
                  stackId="a"
                  fill="var(--color-want_to_visit)"
                  radius={[0, 4, 4, 0]}
                />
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
              margin={{ left: 4, right: 8, top: 28, bottom: 4 }}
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
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar
                dataKey="places"
                fill="var(--color-places)"
                radius={8}
              >
                <LabelList
                  position="top"
                  offset={12}
                  className="fill-text"
                  fontSize={12}
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </ChartCard>

      <ChartCard
        title={t("profile.dashboard.monthsTitle")}
        description={t("profile.dashboard.monthsDesc")}
      >
        {monthData.length === 0 ? (
          <EmptyChartHint />
        ) : (
          <ChartContainer
            config={monthConfig}
            className="aspect-auto w-full"
            style={{ height: monthChartHeight }}
          >
            <BarChart
              accessibilityLayer
              data={monthData}
              layout="vertical"
              margin={{ left: 0, right: 16, top: 4, bottom: 4 }}
            >
              <CartesianGrid horizontal={false} />
              <YAxis
                dataKey="month"
                type="category"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                hide
              />
              <XAxis dataKey="places" type="number" hide />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Bar
                dataKey="places"
                fill="var(--color-places)"
                radius={4}
              >
                <LabelList
                  dataKey="month"
                  position="insideLeft"
                  offset={8}
                  className="fill-(--color-label)"
                  fontSize={12}
                />
                <LabelList
                  dataKey="places"
                  position="right"
                  offset={8}
                  className="fill-text"
                  fontSize={12}
                />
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
