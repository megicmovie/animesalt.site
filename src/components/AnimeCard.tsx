import { Link } from "@tanstack/react-router";
import type { AnimeCardRow } from "@/lib/db.server";
import { animePath } from "@/lib/site";

export function AnimeCard({ item, priority = false }: { item: AnimeCardRow; priority?: boolean }) {
  const title = item.english_title || item.title;
  const hindi = item.languages?.includes("Hindi Dub");

  return (
    <Link
      to="/anime/$slug"
      params={{ slug: item.slug }}
      className="group block focus:outline-none"
      aria-label={title}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface-2 ring-1 ring-border/60 transition duration-300 group-hover:ring-primary/70 group-focus-visible:ring-primary">
        {item.poster_url ? (
          <img
            src={item.poster_url}
            alt={`${title} poster`}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-3 text-center text-xs text-muted-foreground">
            {title}
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent opacity-80" />

        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {item.rating ? (
            <span className="rounded-md bg-background/85 px-1.5 py-0.5 text-[11px] font-semibold text-primary backdrop-blur">
              ★ {item.rating.toFixed(1)}
            </span>
          ) : null}
          {hindi ? (
            <span className="rounded-md bg-accent/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-foreground">
              Hindi
            </span>
          ) : null}
        </div>

        <div className="absolute bottom-0 w-full p-2">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="rounded bg-surface-2/90 px-1.5 py-0.5 font-medium text-foreground">
              {item.type === "Movie" ? "Movie" : `${item.episode_count} EP`}
            </span>
            {item.year ? <span>{item.year}</span> : null}
          </div>
        </div>
      </div>

      <h3 className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-foreground/90 transition group-hover:text-primary">
        {title}
      </h3>
    </Link>
  );
}

export function AnimeCardSkeleton() {
  return (
    <div>
      <div className="aspect-[2/3] animate-pulse rounded-xl bg-surface-2" />
      <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-surface-2" />
    </div>
  );
}
