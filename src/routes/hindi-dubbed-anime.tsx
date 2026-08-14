import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getCatalog } from "@/lib/catalog.functions";
import { FacetListing, validatePageSearch } from "@/components/FacetListing";

export const Route = createFileRoute("/hindi-dubbed-anime")({
  validateSearch: validatePageSearch,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => getCatalog({ data: { language: "Hindi Dub", sort: "popular", page: deps.page } }),
  head: () => ({
    meta: [
      { title: "Hindi Dubbed Anime — Watch Online Free | AnimeSat" },
      { name: "description", content: "Watch Hindi dubbed anime series and movies online free. New Hindi dub episodes added regularly with multiple streaming servers." },
      { property: "og:title", content: "Hindi Dubbed Anime | AnimeSat" },
      { property: "og:description", content: "Watch Hindi dubbed anime series and movies online free." },
      { property: "og:url", content: "/hindi-dubbed-anime" },
    ],
    links: [{ rel: "canonical", href: "/hindi-dubbed-anime" }],
  }),
  component: HindiPage,
});

function HindiPage() {
  const data = Route.useLoaderData();
  const { page } = Route.useSearch();
  const navigate = useNavigate({ from: "/hindi-dubbed-anime" });
  return (
    <FacetListing
      title="Hindi dubbed anime"
      intro="Anime series and movies with Hindi audio. Every title below has at least one Hindi dubbed streaming server."
      items={data.items}
      total={data.total}
      page={page}
      onPage={(next) => navigate({ search: { page: next } })}
    />
  );
}
