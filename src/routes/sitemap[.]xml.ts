import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { getSitemapAnime } from "@/lib/catalog.functions";

// TODO: replace with the project URL once a custom domain is set.
const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const anime = await getSitemapAnime();
        const staticPaths = ["/", "/browse", "/series", "/movies", "/hindi-dubbed-anime", "/genres", "/about", "/dmca", "/privacy", "/terms"];
        const urls = [
          ...staticPaths.map((path) => `  <url>\n    <loc>${BASE_URL}${path}</loc>\n    <changefreq>daily</changefreq>\n  </url>`),
          ...anime.map((row) => `  <url>\n    <loc>${BASE_URL}/anime/${row.slug}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`),
        ];
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          "</urlset>",
        ].join("\n");
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
