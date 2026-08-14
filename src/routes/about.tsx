import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About AnimeSat — Free Anime Streaming Library" },
      { name: "description", content: "AnimeSat is a free anime catalogue and streaming guide with Hindi dubbed and subbed episodes, watchlists and fast updates." },
      { property: "og:title", content: "About AnimeSat" },
      { property: "og:description", content: "A free anime catalogue with Hindi dub, subs and watchlists." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-4">
      <h1 className="text-3xl font-black">About AnimeSat</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        AnimeSat is a catalogue and streaming guide for anime fans in India and around the world. We index
        series and movies, organise them by season and episode, and link to publicly available streaming
        servers — including Hindi dubbed audio where available.
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Create a free account to keep a watchlist, mark favourites and pick up where you left off on any device.
      </p>
    </article>
  ),
});
