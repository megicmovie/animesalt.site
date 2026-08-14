import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getWatchData } from "@/lib/catalog.functions";
import { saveProgress } from "@/lib/user.functions";
import { VideoPlayer } from "@/components/VideoPlayer";
import { EpisodeList } from "@/components/EpisodeList";
import { Comments } from "@/components/Comments";
import { AdSlot } from "@/components/AdSlot";
import { useSession } from "@/hooks/useSession";

function parseEpisodeParam(value: string) {
  const match = /^(?:season-(\d+)-)?episode-(\d+)$/.exec(value);
  if (!match) return null;
  return { season: match[1] ? Number(match[1]) : 1, episode: Number(match[2]) };
}

function episodeSlug(season: number, episode: number) {
  return season > 1 ? `season-${season}-episode-${episode}` : `episode-${episode}`;
}

export const Route = createFileRoute("/watch/$slug/$episode")({
  loader: async ({ params }) => {
    const parsed = parseEpisodeParam(params.episode);
    if (!parsed) throw notFound();
    const data = await getWatchData({
      data: { slug: params.slug, season: parsed.season, episode: parsed.episode },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Episode not found | AnimeSat" }, { name: "robots", content: "noindex" }] };
    }
    const name = loaderData.anime.english_title || loaderData.anime.title;
    const episode = loaderData.episode;
    const label =
      loaderData.anime.type === "Movie"
        ? name
        : `${name} Season ${episode.season_number} Episode ${episode.episode_number}`;
    const title = `Watch ${label} Online | AnimeSat`;
    const description = `Stream ${label}${episode.title ? ` — ${episode.title}` : ""} online free with multiple servers, Hindi dub and subbed options.`.slice(0, 155);
    const url = `/watch/${params.slug}/${params.episode}`;
    const meta = [
      { title: title.slice(0, 68) },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "video.episode" },
      { property: "og:url", content: url },
    ];
    const image = episode.thumbnail_url || loaderData.anime.poster_url;
    if (image?.startsWith("https://")) {
      meta.push({ property: "og:image", content: image });
      meta.push({ name: "twitter:image", content: image });
    }
    return {
      meta,
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: label,
            description,
            thumbnailUrl: image ?? undefined,
            uploadDate: episode.created_at ?? undefined,
            embedUrl: loaderData.sources[0]?.url,
          }),
        },
      ],
    };
  },
  component: WatchPage,
});

function WatchPage() {
  const data = Route.useLoaderData();
  const params = Route.useParams();
  const { user } = useSession();
  const persist = useServerFn(saveProgress);
  const name = data.anime.english_title || data.anime.title;
  const label =
    data.anime.type === "Movie"
      ? name
      : `${name} — S${data.episode.season_number} E${data.episode.episode_number}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span className="px-1">/</span>
        <Link to="/anime/$slug" params={{ slug: params.slug }} className="hover:text-primary">{name}</Link>
        <span className="px-1">/</span>
        <span className="text-foreground">Episode {data.episode.episode_number}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <VideoPlayer
            sources={data.sources}
            title={label}
            poster={data.episode.thumbnail_url || data.anime.poster_url}
            onHeartbeat={
              user
                ? (seconds) => {
                    void persist({
                      data: {
                        animeId: data.anime.id,
                        episodeId: data.episode.id,
                        position: seconds,
                        duration: 1440,
                        completed: seconds > 1200,
                      },
                    });
                  }
                : undefined
            }
          />

          <h1 className="mt-4 text-xl font-bold sm:text-2xl">
            {data.episode.title || label}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.anime.type === "Movie"
              ? "Full movie"
              : `Season ${data.episode.season_number}, Episode ${data.episode.episode_number}`}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {data.previous ? (
              <Link
                to="/watch/$slug/$episode"
                params={{ slug: params.slug, episode: episodeSlug(data.previous.season_number, data.previous.episode_number) }}
                className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary"
              >
                ← Previous
              </Link>
            ) : null}
            {data.next ? (
              <Link
                to="/watch/$slug/$episode"
                params={{ slug: params.slug, episode: episodeSlug(data.next.season_number, data.next.episode_number) }}
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Next episode →
              </Link>
            ) : null}
            <Link
              to="/anime/$slug"
              params={{ slug: params.slug }}
              className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary"
            >
              All episodes
            </Link>
          </div>

          {data.episode.overview ? (
            <p className="mt-4 max-w-3xl text-sm text-muted-foreground">{data.episode.overview}</p>
          ) : null}

          <AdSlot placement="player-below" className="mt-6" />

          <div className="mt-8">
            <Comments episodeId={data.episode.id} />
          </div>
        </div>

        <aside className="min-w-0">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Episodes</h2>
          <div className="max-h-[70vh] overflow-y-auto pr-1">
            <EpisodeList
              slug={params.slug}
              episodes={data.episodes.map((episode, index) => ({
                id: index,
                season_number: episode.season_number,
                episode_number: episode.episode_number,
                title: episode.title,
              }))}
              posterUrl={data.anime.poster_url}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
