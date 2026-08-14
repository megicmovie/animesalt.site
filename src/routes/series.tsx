import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getCatalog } from "@/lib/catalog.functions";
import { FacetListing, validatePageSearch } from "@/components/FacetListing";

export const Route = createFileRoute("/series")({
  validateSearch: validatePageSearch,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => getCatalog({ data: { type: "Series", sort: "popular", page: deps.page } }),
  head: () => ({
    meta: [
      { title: "Anime Series — Watch Full Seasons Online | AnimeSat" },
      { name: "description", content: "Watch complete anime series with every season and episode, in Hindi dub, English dub and subbed versions." },
      { property: "og:title", content: "Anime Series | AnimeSat" },
      { property: "og:description", content: "Complete anime series with every season and episode." },
      { property: "og:url", content: "/series" },
    ],
    links: [{ rel: "canonical", href: "/series" }],
  }),
  component: SeriesPage,
});

function SeriesPage() {
  const data = Route.useLoaderData();
  const { page } = Route.useSearch();
  const navigate = useNavigate({ from: "/series" });
  return (
    <FacetListing
      title="Anime series"
      intro="Every ongoing and completed anime series in the AnimeSat library, with full season and episode guides."
      items={data.items}
      total={data.total}
      page={page}
      onPage={(next) => navigate({ search: { page: next } })}
    />
  );
}
