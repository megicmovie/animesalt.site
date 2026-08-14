import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | AnimeSat" },
      { name: "description", content: "The terms that apply when you use the AnimeSat anime catalogue, accounts, comments and streaming links." },
      { property: "og:title", content: "Terms of Service | AnimeSat" },
      { property: "og:description", content: "Terms that apply when using AnimeSat." },
      { property: "og:url", content: "/terms" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-4">
      <h1 className="text-3xl font-black">Terms of service</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        By using AnimeSat you agree to use the service lawfully, to keep comments respectful and free of
        spoilers, spam and abuse, and to accept that streaming links are provided by third parties whose
        availability we cannot guarantee.
      </p>
    </article>
  ),
});
