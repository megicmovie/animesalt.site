import { createFileRoute, Link } from "@tanstack/react-router";
import { getHomeData } from "@/lib/catalog.functions";
import { AnimeRail } from "@/components/AnimeRail";
import { AdSlot } from "@/components/AdSlot";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  head: () => ({
    meta: [
      { title: "AnimeSat — Watch Anime Online, Hindi Dubbed & Subbed" },
      {
        name: "description",
        content:
          "Stream anime series and movies free on AnimeSat. Hindi dubbed and subbed episodes, multiple servers, fast updates and a personal watchlist.",
      },
      { property: "og:title", content: "AnimeSat — Watch Anime Online, Hindi Dubbed & Subbed" },
      { property: "og:description", content: SITE.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
  errorComponent: () => <p className="p-10 text-center text-sm text-muted-foreground">Could not load the homepage.</p>,
});

function Home() {
  const data = Route.useLoaderData();
  const hero = data.trending[0];

  return (
    <div className="mx-auto max-w-7xl px-4">
      {hero ? (
        <section className="relative mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-center">
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                Trending now
              </span>
              <h1 className="text-balance-title mt-3 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
                {hero.english_title || hero.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Watch {data.counts.anime.toLocaleString()} anime titles and{" "}
                {data.counts.episodes.toLocaleString()} episodes — Hindi dub, English dub and subbed, with
                multiple streaming servers.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/anime/$slug"
                  params={{ slug: hero.slug }}
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  Watch now
                </Link>
                <Link
                  to="/browse"
                  search={{ q: "", genre: "", year: 0, type: "", status: "", language: "", sort: "popular", page: 1 }}
                  className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:border-primary"
                >
                  Browse catalog
                </Link>
              </div>
            </div>
            {hero.poster_url ? (
              <img
                src={hero.poster_url}
                alt={`${hero.english_title || hero.title} poster`}
                className="mx-auto hidden w-[220px] rounded-xl object-cover shadow-2xl lg:block"
                fetchPriority="high"
              />
            ) : null}
          </div>
        </section>
      ) : null}

      <AdSlot placement="home-top" className="mt-6" />

      <AnimeRail title="Trending this week" items={data.trending} priority href={{ to: "/browse", search: { q: "", genre: "", year: 0, type: "", status: "", language: "", sort: "popular", page: 1 } }} />
      <AnimeRail title="Latest episode updates" subtitle="Fresh releases added to the library" items={data.recent} />
      <AnimeRail title="Hindi dubbed anime" items={data.hindi} href={{ to: "/hindi-dubbed-anime" }} />
      <AnimeRail title="Top rated of all time" items={data.topRated} />
      <AnimeRail title="Anime movies" items={data.movies} href={{ to: "/movies" }} />
      <AnimeRail title="Popular series" items={data.popular} href={{ to: "/series" }} />

      <section className="py-8">
        <h2 className="text-lg font-bold sm:text-xl">Browse by genre</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {data.taxonomies.genres.map((genre) => (
            <Link
              key={genre.slug}
              to="/genre/$slug" search={{ page: 1 }}
              params={{ slug: genre.slug }}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm hover:border-primary hover:text-primary"
            >
              {genre.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
