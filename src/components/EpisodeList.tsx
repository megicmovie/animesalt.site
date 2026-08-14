import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";

export type EpisodeRow = {
  id: number;
  season_number: number;
  episode_number: number;
  title: string | null;
  overview?: string | null;
  thumbnail_url?: string | null;
};

function episodeSlug(season: number, episode: number) {
  return season > 1 ? `season-${season}-episode-${episode}` : `episode-${episode}`;
}

export function EpisodeList({
  slug,
  episodes,
  currentId,
  posterUrl,
}: {
  slug: string;
  episodes: EpisodeRow[];
  currentId?: number;
  posterUrl?: string | null;
}) {
  const seasons = useMemo(
    () => Array.from(new Set(episodes.map((episode) => episode.season_number))).sort((a, b) => a - b),
    [episodes],
  );
  const current = episodes.find((episode) => episode.id === currentId);
  const [season, setSeason] = useState(current?.season_number ?? seasons[0] ?? 1);
  const [query, setQuery] = useState("");

  const visible = episodes
    .filter((episode) => episode.season_number === season)
    .filter((episode) =>
      query.trim()
        ? String(episode.episode_number).includes(query.trim()) ||
          (episode.title ?? "").toLowerCase().includes(query.trim().toLowerCase())
        : true,
    );

  if (!episodes.length) {
    return <p className="text-sm text-muted-foreground">Episodes are being added for this title.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="scrollbar-none flex min-w-0 gap-2 overflow-x-auto">
          {seasons.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSeason(value)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                value === season
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              Season {value}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ep #"
          aria-label="Filter episodes"
          className="h-8 w-20 shrink-0 rounded-full border border-border bg-surface px-3 text-xs focus:border-primary focus:outline-none"
        />
      </div>

      <ul className="grid gap-2">
        {visible.map((episode) => (
          <li key={episode.id}>
            <Link
              to="/watch/$slug/$episode"
              params={{ slug, episode: episodeSlug(episode.season_number, episode.episode_number) }}
              className={`flex items-center gap-3 rounded-xl border p-2 transition hover:border-primary/70 ${
                episode.id === currentId ? "border-primary bg-surface-2" : "border-border/70 bg-surface/60"
              }`}
            >
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                {episode.thumbnail_url || posterUrl ? (
                  <img
                    src={episode.thumbnail_url || posterUrl!}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : null}
                <span className="absolute bottom-1 left-1 rounded bg-background/80 px-1 text-[10px] font-semibold">
                  E{episode.episode_number}
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {episode.title || `Episode ${episode.episode_number}`}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  Season {episode.season_number} · Episode {episode.episode_number}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
