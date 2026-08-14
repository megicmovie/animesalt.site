export const SITE = {
  name: "AnimeSat",
  domain: "animesat.site",
  tagline: "Watch anime with Hindi dub, subs and multi-server streaming",
  description:
    "Stream and track anime series and movies with Hindi dubbed audio, multiple servers, episode guides and a personal watchlist.",
  twitter: "@animesat",
} as const;

export type AnimeType = "Series" | "Movie";

export function titleCase(value: string) {
  return value
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "episode-13" -> 13 ; "13" -> 13 */
export function parseEpisodeSlug(value: string) {
  const match = /(\d+)\s*$/.exec(value);
  return match ? Number(match[1]) : NaN;
}

/** "season-2" -> 2 */
export function parseSeasonSlug(value: string) {
  const match = /(\d+)\s*$/.exec(value);
  return match ? Number(match[1]) : NaN;
}

export function animePath(slug: string) {
  return `/anime/${slug}`;
}

export function watchPath(slug: string, season: number, episode: number) {
  return season > 1
    ? `/watch/${slug}/season-${season}-episode-${episode}`
    : `/watch/${slug}/episode-${episode}`;
}

export function episodePath(slug: string, season: number, episode: number) {
  return season > 1
    ? `/anime/${slug}/season-${season}-episode-${episode}`
    : `/anime/${slug}/episode-${episode}`;
}

export function seasonPath(slug: string, season: number) {
  return `/anime/${slug}/season-${season}`;
}

export function formatRating(rating: number | null | undefined) {
  if (rating === null || rating === undefined) return null;
  return rating.toFixed(1);
}

export function clampPage(page: number, max = 500) {
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(Math.floor(page), max);
}

export const PAGE_SIZE = 30;
