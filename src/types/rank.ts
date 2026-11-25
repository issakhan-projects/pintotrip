/**
 * Traveler ranks earned from aggregated in-app activity.
 * Machine ids are English/ASCII lowercase slugs.
 */

export const RANK_IDS = [
  "newbie",
  "curious-wanderer",
  "weekend-explorer",
  "pathfinder",
  "experienced-traveler",
  "world-rover",
  "seasoned-voyager",
  "legendary-globetrotter",
  "odyssey-captain",
  "eternal-explorer",
] as const;

export type RankId = (typeof RANK_IDS)[number];

export interface RankDefinition {
  id: RankId;
  /** Minimum travel score required to hold this rank. */
  minScore: number;
  /** Portrait asset under /public/ranks. */
  imageSrc: string;
  /** Soft accent used for rings / progress. */
  accent: string;
}
