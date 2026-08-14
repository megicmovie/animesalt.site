import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dmca")({
  head: () => ({
    meta: [
      { title: "DMCA & Copyright Policy | AnimeSat" },
      { name: "description", content: "AnimeSat hosts no video files. Read our DMCA policy and how to submit a copyright takedown request." },
      { property: "og:title", content: "DMCA & Copyright Policy | AnimeSat" },
      { property: "og:description", content: "How to submit a copyright takedown request to AnimeSat." },
      { property: "og:url", content: "/dmca" },
    ],
    links: [{ rel: "canonical", href: "/dmca" }],
  }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-12 space-y-4">
      <h1 className="text-3xl font-black">DMCA &amp; copyright</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        AnimeSat does not host, upload or store any video files on its servers. All media is embedded from
        third-party providers that are publicly accessible on the internet.
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        If you are a copyright owner and believe content indexed here infringes your rights, send a notice
        including the exact URLs, proof of ownership and your contact details. Valid notices are actioned
        promptly and the affected links are removed from our index.
      </p>
    </article>
  ),
});
