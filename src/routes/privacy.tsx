import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | AnimeSat" },
      { name: "description", content: "How AnimeSat handles your account data, watch history, cookies and third-party advertising." },
      { property: "og:title", content: "Privacy Policy | AnimeSat" },
      { property: "og:description", content: "How AnimeSat handles account data, cookies and advertising." },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-4">
      <h1 className="text-3xl font-black">Privacy policy</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        We store only what is needed to run your account: your email address, watchlist, favourites, ratings
        and watch progress. You can delete your account at any time and the associated data is removed.
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Third-party advertising and embedded video providers may set their own cookies. We do not sell
        personal data.
      </p>
    </article>
  ),
});
