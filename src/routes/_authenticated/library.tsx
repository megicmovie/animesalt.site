import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getLibrary } from "@/lib/user.functions";
import { AnimeGrid } from "@/components/AnimeRail";
import type { AnimeCardRow } from "@/lib/db.server";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/library")({
  head: () => ({
    meta: [
      { title: "My List — Watchlist & Continue Watching | AnimeSat" },
      { name: "description", content: "Your personal AnimeSat library: watchlist, favourites and continue watching." },
      { property: "og:title", content: "My List | AnimeSat" },
      { property: "og:description", content: "Your watchlist, favourites and continue watching." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LibraryPage,
});

function LibraryPage() {
  const load = useServerFn(getLibrary);
  const { data, isLoading } = useQuery({ queryKey: ["library"], queryFn: () => load({}) });

  if (isLoading) return <p className="p-10 text-center text-sm text-muted-foreground">Loading your library…</p>;

  const watchlist = (data?.watchlist ?? []).map((row) => row.anime).filter(Boolean) as unknown as AnimeCardRow[];
  const favorites = (data?.favorites ?? []).map((row) => row.anime).filter(Boolean) as unknown as AnimeCardRow[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <h1 className="truncate text-2xl font-black sm:text-3xl">My list</h1>
        <button
          type="button"
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = "/";
          }}
          className="shrink-0 rounded-full border border-border px-4 py-2 text-sm hover:border-primary"
        >
          Sign out
        </button>
      </div>

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold">Continue watching</h2>
        {data?.progress.length ? (
          <ul className="grid gap-2">
            {data.progress.slice(0, 12).map((row, index) => {
              const anime = row.anime as unknown as { slug: string; title: string; poster_url: string | null } | null;
              const episode = row.episode as unknown as { season_number: number; episode_number: number } | null;
              if (!anime || !episode) return null;
              return (
                <li key={index}>
                  <Link
                    to="/watch/$slug/$episode"
                    params={{
                      slug: anime.slug,
                      episode:
                        episode.season_number > 1
                          ? `season-${episode.season_number}-episode-${episode.episode_number}`
                          : `episode-${episode.episode_number}`,
                    }}
                    className="flex items-center gap-3 rounded-xl border border-border/70 bg-surface/60 p-2 hover:border-primary"
                  >
                    {anime.poster_url ? (
                      <img src={anime.poster_url} alt="" className="h-16 w-12 rounded object-cover" loading="lazy" />
                    ) : null}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{anime.title}</p>
                      <p className="text-xs text-muted-foreground">
                        S{episode.season_number} E{episode.episode_number}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Nothing in progress yet.</p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold">Watchlist</h2>
        {watchlist.length ? <AnimeGrid items={watchlist} /> : <p className="text-sm text-muted-foreground">Your watchlist is empty.</p>}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold">Favourites</h2>
        {favorites.length ? <AnimeGrid items={favorites} /> : <p className="text-sm text-muted-foreground">No favourites yet.</p>}
      </section>
    </div>
  );
}
