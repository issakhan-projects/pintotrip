import { RANK_IDS, type RankDefinition, type RankId } from "@/types/rank";

/**
 * Ordered lowest → highest. Titles/descriptions live in i18n (`ranks.items.{id}`).
 */
export const RANK_CATALOG: readonly RankDefinition[] = [
  {
    id: "newbie",
    minScore: 0,
    imageSrc: "/ranks/newbie.jpg",
    accent: "#9CA3AF",
  },
  {
    id: "curious-wanderer",
    minScore: 25,
    imageSrc: "/ranks/curious-wanderer.jpg",
    accent: "#7A3D9E",
  },
  {
    id: "weekend-explorer",
    minScore: 75,
    imageSrc: "/ranks/weekend-explorer.jpg",
    accent: "#0D9488",
  },
  {
    id: "pathfinder",
    minScore: 120,
    imageSrc: "/ranks/pathfinder.jpg",
    accent: "#4F46E5",
  },
  {
    id: "experienced-traveler",
    minScore: 180,
    imageSrc: "/ranks/experienced-traveler.jpg",
    accent: "#2563EB",
  },
  {
    id: "world-rover",
    minScore: 350,
    imageSrc: "/ranks/world-rover.jpg",
    accent: "#CA8A04",
  },
  {
    id: "seasoned-voyager",
    minScore: 475,
    imageSrc: "/ranks/seasoned-voyager.jpg",
    accent: "#C2410C",
  },
  {
    id: "legendary-globetrotter",
    minScore: 600,
    imageSrc: "/ranks/legendary-globetrotter.jpg",
    accent: "#B45309",
  },
  {
    id: "odyssey-captain",
    minScore: 900,
    imageSrc: "/ranks/odyssey-captain.jpg",
    accent: "#7C3AED",
  },
  {
    id: "eternal-explorer",
    minScore: 1400,
    imageSrc: "/ranks/eternal-explorer.jpg",
    accent: "#BE185D",
  },
] as const;

const BY_ID = new Map(RANK_CATALOG.map((rank) => [rank.id, rank]));

export function getRankDefinition(id: RankId): RankDefinition {
  const found = BY_ID.get(id);
  if (!found) {
    throw new Error(`Unknown rank id: ${id}`);
  }
  return found;
}

export function isRankId(value: string): value is RankId {
  return (RANK_IDS as readonly string[]).includes(value);
}
