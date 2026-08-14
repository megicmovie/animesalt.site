import { createFileRoute, Link } from "@tanstack/react-router";
import { getTaxonomies } from "@/lib/catalog.functions";

export const Route = createFileRoute("/genres")({
  loader: () => getTaxonomies(),
  head: () => ({
    meta: [
      { title: "Anime Genres — Action, Romance, Isekai & More | AnimeSat" },
      { name: "description", content: "Explore anime by genre on AnimeSat: action, adventure, romance, isekai, shounen, slice of life and dozens more categories." },
      { property: "og:title", content: "Anime Genres | AnimeSat" },
      { property: "og:description", content: "Explore anime by genre: action, romance, isekai and more." },
      { property: "og:url", content: "/genres" },
    ],
    links: [{ rel: "canonical", href: "/genres" }],
  }),
  component: GenresPage,
});

function GenresPage() {
  const data = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-black sm:text-3xl">Anime genres</h1>
      <p className="mt-2 text-sm text-muted-foreground">Pick a genre to see every matching series and movie.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {data.genres.map((genre) => (
          <Link
            key={genre.slug}
            to="/genre/$slug" search={{ page: 1 }}
            params={{ slug: genre.slug }}
            className="rounded-xl border border-border bg-surface p-4 transition hover:border-primary"
          >
            <span className="font-semibold">{genre.name}</span>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-bold">Browse by year</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {data.years.map((year) => (
          <Link
            key={year}
            to="/year/$year" search={{ page: 1 }}
            params={{ year: String(year) }}
            className="rounded-full border border-border bg-surface px-4 py-2 text-sm hover:border-primary"
          >
            {year}
          </Link>
        ))}
      </div>
    </div>
  );
}
