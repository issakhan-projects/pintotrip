import type { LocationStatus } from "@/types/location";

/** High-quality travel photography (Unsplash) + landing illustrations. */
export const LANDING_IMAGES = {
  heroUnknownPlace: "/landing/hero-unknown-place.jpg",
  footerBackground: "/landing/footer-background.jpg",
  heroPetra:
    "https://images.unsplash.com/photo-1666689464611-ab58097a06cf?auto=format&fit=crop&w=1200&q=80",
  petra:
    "https://images.unsplash.com/photo-1666689464611-ab58097a06cf?auto=format&fit=crop&w=1200&q=80",
  tokyo:
    "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1600&q=80",
  tokyoStreet:
    "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
  tokyoFuji:
    "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
  tokyoNight:
    "https://images.unsplash.com/photo-1513407030348-c983a97b98d8?auto=format&fit=crop&w=800&q=80",
  tokyoTemple:
    "https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?auto=format&fit=crop&w=800&q=80",
  tokyoFood:
    "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80",
  finalCta:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80",
  mapVisual: "/everyPlaceToVisit2.png",
  santorini:
    "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=2000&q=80",
  athens:
    "https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=400&q=80",
  santoriniTown:
    "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=400&q=80",
  crete:
    "https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?auto=format&fit=crop&w=400&q=80",
  oia:
    "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=200&q=80",
  fira:
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=200&q=80",
  kamari:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80",
  plaka:
    "https://images.unsplash.com/photo-1536198899635-446f211a8485?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
} as const;

/** Demo place coords — Al-Khazneh (display copy via `landing.demo.*`). */
export const DEMO_PLACE = {
  lat: 30.3285,
  lon: 35.4444,
} as const;

export interface LandingMapPin {
  id: string;
  title: string;
  lat: number;
  lon: number;
  status: LocationStatus;
}

export const WORLD_MAP_PINS: LandingMapPin[] = [
  { id: "paris", title: "Paris", lat: 48.8566, lon: 2.3522, status: "visited" },
  { id: "tokyo", title: "Tokyo", lat: 35.6762, lon: 139.6503, status: "planned" },
  { id: "dubai", title: "Dubai", lat: 25.2048, lon: 55.2708, status: "visited" },
  { id: "petra", title: "Petra", lat: 30.3285, lon: 35.4444, status: "planned" },
  { id: "bali", title: "Bali", lat: -8.4095, lon: 115.1889, status: "planned" },
  {
    id: "casablanca",
    title: "Casablanca",
    lat: 33.5731,
    lon: -7.5898,
    status: "visited",
  },
  {
    id: "iceland",
    title: "Iceland",
    lat: 64.1466,
    lon: -21.9426,
    status: "planned",
  },
];

/** Tokyo preview media (display copy via `landing.explore.tokyo.*`). */
export const TOKYO_PREVIEW = {
  image: LANDING_IMAGES.tokyoFuji,
  gallery: [
    LANDING_IMAGES.tokyoStreet,
    LANDING_IMAGES.tokyoNight,
    LANDING_IMAGES.tokyoTemple,
    LANDING_IMAGES.tokyoFood,
  ],
} as const;

export const HERO_FEATURE_KEYS = [
  "fromPhotos",
  "saveMap",
  "travelInfo",
] as const;

/** Illustration-only assets for the Features bento (text via i18n). */
export const FEATURE_CARD_IMAGES = {
  map: "/landing/feature-map.jpg",
  photo: "/landing/feature-photo.jpg",
  insights: "/landing/feature-insights.jpg",
  planner: "/landing/feature-planner.jpg",
  sync: "/landing/feature-sync.jpg",
} as const;

export const PROBLEM_KEYS = ["screenshots", "tabs", "context"] as const;

export const PROBLEM_CARD_IMAGES = {
  screenshots: "/landing/problem-screenshots.jpg",
  tabs: "/landing/problem-tabs.jpg",
  context: "/landing/problem-context.jpg",
} as const;

export const SOLUTION_STEP_KEYS = ["drop", "find", "map"] as const;

export const SOLUTION_STEP_IMAGES = {
  drop: "/landing/solution-drop.jpg",
  find: "/landing/solution-find.jpg",
  map: "/landing/solution-map.jpg",
} as const;

export const FEATURE_CARD_KEYS = [
  "map",
  "photo",
  "insights",
  "planner",
  "sync",
] as const;
