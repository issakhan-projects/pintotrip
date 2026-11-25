import type { SavedFavoriteCity } from "@/hooks/useFavoriteCities";
import type { SavedLocation } from "@/hooks/useLocations";
import { resolveCountryCode } from "@/lib/countries";
import { countryIdFromParts, isAsciiId, slugifyId } from "@/lib/utils";
import type { RankDefinition, RankId } from "@/types/rank";
import type { TripPlannerDoc } from "@/types/trip-planner";
import type { UserProfile } from "@/types/user";
import { RANK_CATALOG } from "@/features/ranks/catalog";

function countryKey(place: SavedLocation): string {
  const code =
    resolveCountryCode(place.country.id) ||
    resolveCountryCode(place.country.name);
  if (code) return code.toLowerCase();
  return countryIdFromParts(place.country.name, place.country.id);
}

function cityKey(place: SavedLocation): string {
  const country = countryKey(place);
  const cityId = isAsciiId(place.city.id)
    ? place.city.id.trim().toLowerCase()
    : slugifyId(place.city.name);
  return `${country}:${cityId}`;
}

function hasFilledTravelProfile(profile: UserProfile | null | undefined): boolean {
  const tp = profile?.travelProfile;
  if (!tp) return false;
  return Boolean(
    tp.travelExperience ||
      (tp.preferredTravelTypes && tp.preferredTravelTypes.length > 0) ||
      tp.preferredTripStyle ||
      tp.planningStyle
  );
}

export interface RankScoreBreakdown {
  score: number;
  visited: number;
  planned: number;
  wantToVisit: number;
  visitedCountries: number;
  visitedCities: number;
  trips: number;
  completedTrips: number;
  favoriteCities: number;
  travelProfile: boolean;
}

/**
 * Travel score weighted toward real visits — not a pile of planned pins.
 * Visited places / countries / cities drive rank; planned & want-to-visit are light.
 */
export function computeTravelScoreBreakdown(input: {
  locations: SavedLocation[];
  trips: TripPlannerDoc[];
  favoriteCities: SavedFavoriteCity[];
  profile: UserProfile | null | undefined;
}): RankScoreBreakdown {
  const { locations, trips, favoriteCities, profile } = input;

  let visited = 0;
  let planned = 0;
  let wantToVisit = 0;
  const visitedCountries = new Set<string>();
  const visitedCities = new Set<string>();

  for (const place of locations) {
    if (place.deleted === true) continue;
    if (place.status === "visited") {
      visited += 1;
      visitedCountries.add(countryKey(place));
      visitedCities.add(cityKey(place));
    } else if (place.status === "planned") {
      planned += 1;
    } else if (place.status === "want_to_visit") {
      wantToVisit += 1;
    }
  }

  const completedTrips = trips.filter((t) => t.status === "completed").length;
  const travelProfile = hasFilledTravelProfile(profile);

  const score =
    visited * 12 +
    planned * 1 +
    wantToVisit * 1 +
    visitedCountries.size * 28 +
    visitedCities.size * 6 +
    trips.length * 6 +
    completedTrips * 35 +
    favoriteCities.length * 2 +
    (travelProfile ? 5 : 0);

  return {
    score,
    visited,
    planned,
    wantToVisit,
    visitedCountries: visitedCountries.size,
    visitedCities: visitedCities.size,
    trips: trips.length,
    completedTrips,
    favoriteCities: favoriteCities.length,
    travelProfile,
  };
}

/** @deprecated Prefer computeTravelScoreBreakdown for status-aware scoring. */
export function computeTravelScore(breakdown: RankScoreBreakdown): number {
  return breakdown.score;
}

export interface RankProgress {
  score: number;
  current: RankDefinition;
  next: RankDefinition | null;
  /** 0–1 progress toward the next rank (1 when at max). */
  progressToNext: number;
  pointsToNext: number;
  unlockedIds: RankId[];
  breakdown: RankScoreBreakdown;
}

export function evaluateRank(input: {
  locations: SavedLocation[];
  trips: TripPlannerDoc[];
  favoriteCities: SavedFavoriteCity[];
  profile: UserProfile | null | undefined;
}): RankProgress {
  const breakdown = computeTravelScoreBreakdown(input);
  const score = breakdown.score;

  let current = RANK_CATALOG[0]!;
  for (const rank of RANK_CATALOG) {
    if (score >= rank.minScore) current = rank;
    else break;
  }

  const currentIndex = RANK_CATALOG.findIndex((r) => r.id === current.id);
  const next = RANK_CATALOG[currentIndex + 1] ?? null;
  const unlockedIds = RANK_CATALOG.slice(0, currentIndex + 1).map((r) => r.id);

  if (!next) {
    return {
      score,
      current,
      next: null,
      progressToNext: 1,
      pointsToNext: 0,
      unlockedIds,
      breakdown,
    };
  }

  const span = next.minScore - current.minScore;
  const gained = Math.max(0, score - current.minScore);
  const progressToNext = span <= 0 ? 1 : Math.min(1, gained / span);

  return {
    score,
    current,
    next,
    progressToNext,
    pointsToNext: Math.max(0, next.minScore - score),
    unlockedIds,
    breakdown,
  };
}
