import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useSession } from "@/hooks/useSession";
import { getAnimeUserState, toggleFavorite, toggleWatchlist, rateAnime } from "@/lib/user.functions";

export function AnimeActions({ animeId }: { animeId: number }) {
  const { user, loading } = useSession();
  const fetchState = useServerFn(getAnimeUserState);
  const setWatchlist = useServerFn(toggleWatchlist);
  const setFavorite = useServerFn(toggleFavorite);
  const setRating = useServerFn(rateAnime);

  const [inList, setInList] = useState(false);
  const [fav, setFav] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchState({ data: { animeId } })
      .then((state) => {
        setInList(state.inWatchlist);
        setFav(state.isFavorite);
        setScore(state.score);
      })
      .catch(() => undefined);
  }, [user, animeId, fetchState]);

  if (loading) return null;

  if (!user) {
    return (
      <Link
        to="/auth"
        className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary"
      >
        Sign in to save
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          const next = !inList;
          setInList(next);
          await setWatchlist({ data: { animeId, active: next } });
          toast.success(next ? "Added to your list" : "Removed from your list");
        }}
        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
          inList ? "bg-primary text-primary-foreground" : "border border-border hover:border-primary"
        }`}
      >
        {inList ? "✓ In my list" : "+ Add to list"}
      </button>
      <button
        type="button"
        aria-pressed={fav}
        onClick={async () => {
          const next = !fav;
          setFav(next);
          await setFavorite({ data: { animeId, active: next } });
        }}
        className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-primary"
      >
        {fav ? "♥ Favourite" : "♡ Favourite"}
      </button>
      <select
        aria-label="Your rating"
        value={score ?? ""}
        onChange={async (event) => {
          const value = Number(event.target.value);
          if (!value) return;
          setScore(value);
          await setRating({ data: { animeId, score: value } });
          toast.success(`Rated ${value}/10`);
        }}
        className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
      >
        <option value="">Rate</option>
        {Array.from({ length: 10 }, (_, index) => 10 - index).map((value) => (
          <option key={value} value={value}>{value}/10</option>
        ))}
      </select>
    </div>
  );
}
