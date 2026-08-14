import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getAnimeDetail } from "@/lib/catalog.functions";
import { AnimeRail } from "@/components/AnimeRail";
import { EpisodeList } from "@/components/EpisodeList";
import { AnimeActions } from "@/components/AnimeActions";
import { Comments } from "@/components/Comments";
import { AdSlot } from "@/components/AdSlot";

export const Route = createFileRoute("/anime/$slug")({
  loader: async ({ params }) => {
    const detail = await getAnimeDetail({ data: { slug: params.slug } });
    if (!detail) throw notFound();
    return detail;
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Anime not found | AnimeSat" }, { name: "robots", content: "noindex" }] };
    }
    const anime = loaderData.anime;
    const name = anime.english_title || anime.title;
    const audio = anime.languages?.includes("Hindi Dub") ? "Hindi dubbed and subbed" : "subbed and dubbed";
    const title = `Watch ${name} ${anime.year ? `(${anime.year}) ` : ""}Online — All Episodes | AnimeSat`;
    const description = (anime.overview || `Stream ${name} online free on AnimeSat with ${audio} episodes and multiple servers.`)
      .replace(/\s+/g, " ")
      .slice(0, 155);
    const url = `/anime/${params.slug}`;
    const meta = [
      { title: title.slice(0, 65) },
      { name: "description", content: description },
      { property: "og:title", content: `Watch ${name} Online | AnimeSat` },
      { property: "og:description", content: description },
      { property: "og:type", content: "video.tv_show" },
      { property: "og:url", content: url },
    ];
    if (anime.poster_url?.startsWith("https://")) {
      meta.push({ property: "og:image", content: anime.poster_url });
      meta.push({ name: "twitter:image", content: anime.poster_url });
    }
    return {
      meta,
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": anime.type === "Movie" ? "Movie" : "TVSeries",
            name,
            description: anime.overview ?? description,
            image: anime.poster_url ?? undefined,
            datePublished: anime.year ? `${anime.year}` : undefined,
            genre: loaderData.genres.map((genre) => genre.name),
            numberOfEpisodes: anime.type === "Movie" ? undefined : anime.episode_count,
            aggregateRating: anime.rating
              ? { "@type": "AggregateRating", ratingValue: anime.rating, bestRating: 10, ratingCount: Math.max(10, anime.popularity ?? 10) }
              : undefined,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "/" },
              { "@type": "ListItem", position: 2, name: anime.type === "Movie" ? "Movies" : "Series", item: anime.type === "Movie" ? "/movies" : "/series" },
              { "@type": "ListItem", position: 3, name, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: AnimeDetail,
});

function AnimeDetail() {
  const data = Route.useLoaderData();
  const anime = data.anime;
  const name = anime.english_title || anime.title;
  const firstEpisode = data.episodes[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span className="px-1">/</span>
        {anime.type === "Movie" ? (
          <Link to="/movies" search={{ page: 1 }} className="hover:text-primary">Movies</Link>
        ) : (
          <Link to="/series" search={{ page: 1 }} className="hover:text-primary">Series</Link>
        )}
        <span className="px-1">/</span>
        <span className="text-foreground">{name}</span>
      </nav>

      <section className="grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-full">
          {anime.poster_url ? (
            <img
              src={anime.poster_url}
              alt={`${name} poster`}
              className="w-full rounded-xl border border-border object-cover"
              fetchPriority="high"
            />
          ) : (
            <div className="aspect-[2/3] rounded-xl bg-surface-2" />
          )}
        </div>

        <div className="min-w-0">
          <h1 className="text-balance-title text-2xl font-black sm:text-4xl">{name}</h1>
          {anime.title !== name ? <p className="mt-1 text-sm text-muted-foreground">{anime.title}</p> : null}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            {anime.rating ? (
              <span className="rounded-md bg-primary/15 px-2 py-1 font-semibold text-primary">★ {anime.rating.toFixed(1)}</span>
            ) : null}
            <span className="rounded-md bg-surface-2 px-2 py-1">{anime.type}</span>
            {anime.year ? <span className="rounded-md bg-surface-2 px-2 py-1">{anime.year}</span> : null}
            <span className="rounded-md bg-surface-2 px-2 py-1">{anime.status}</span>
            {anime.type !== "Movie" ? (
              <span className="rounded-md bg-surface-2 px-2 py-1">{anime.episode_count} episodes</span>
            ) : null}
            {(anime.languages ?? []).map((language: string) => (
              <span key={language} className="rounded-md bg-accent/20 px-2 py-1 text-accent">{language}</span>
            ))}
          </div>

          {anime.overview ? (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">{anime.overview}</p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            {data.genres.map((genre) => (
              <Link
                key={genre.slug}
                to="/genre/$slug" search={{ page: 1 }}
                params={{ slug: genre.slug }}
                className="rounded-full border border-border px-3 py-1 text-xs hover:border-primary hover:text-primary"
              >
                {genre.name}
              </Link>
            ))}
            {data.studios.map((studio) => (
              <Link
                key={studio.slug}
                to="/studio/$slug" search={{ page: 1 }}
                params={{ slug: studio.slug }}
                className="rounded-full border border-border px-3 py-1 text-xs hover:border-primary hover:text-primary"
              >
                {studio.name}
              </Link>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {firstEpisode ? (
              <Link
                to="/watch/$slug/$episode"
                params={{
                  slug: anime.slug,
                  episode:
                    firstEpisode.season_number > 1
                      ? `season-${firstEpisode.season_number}-episode-${firstEpisode.episode_number}`
                      : `episode-${firstEpisode.episode_number}`,
                }}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                ▶ {anime.type === "Movie" ? "Watch movie" : "Watch episode 1"}
              </Link>
            ) : null}
            <AnimeActions animeId={anime.id} />
          </div>
        </div>
      </section>

      <AdSlot placement="detail-mid" className="mt-8" />

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold sm:text-xl">Episodes</h2>
        <EpisodeList slug={anime.slug} episodes={data.episodes} posterUrl={anime.poster_url} />
      </section>

      <div className="mt-10">
        <AnimeRail title="You might also like" items={data.related} />
      </div>

      <div className="mt-8">
        <Comments animeId={anime.id} />
      </div>
    </div>
  );
}
