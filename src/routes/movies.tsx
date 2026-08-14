import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getCatalog } from "@/lib/catalog.functions";
import { FacetListing, validatePageSearch } from "@/components/FacetListing";

export const Route = createFileRoute("/movies")({
  validateSearch: validatePageSearch,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => getCatalog({ data: { type: "Movie", sort: "popular", page: deps.page } }),
  head: () => ({
    meta: [
      { title: "Anime Movies — Watch Online Free | AnimeSat" },
      { name: "description", content: "Stream anime movies online, including Hindi dubbed films, classics and the latest theatrical releases." },
      { property: "og:title", content: "Anime Movies | AnimeSat" },
      { property: "og:description", content: "Stream anime movies including Hindi dubbed films." },
      { property: "og:url", content: "/movies" },
    ],
    links: [{ rel: "canonical", href: "/movies" }],
  }),
  component: MoviesPage,
});

function MoviesPage() {
  const data = Route.useLoaderData();
  const { page } = Route.useSearch();
  const navigate = useNavigate({ from: "/movies" });
  return (
    <FacetListing
      title="Anime movies"
      intro="Feature-length anime films available to stream now, with multiple servers and audio options."
      items={data.items}
      total={data.total}
      page={page}
      onPage={(next) => navigate({ search: { page: next } })}
    />
  );
}
