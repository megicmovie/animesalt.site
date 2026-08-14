import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getCatalog } from "@/lib/catalog.functions";
import { FacetListing, validatePageSearch } from "@/components/FacetListing";

export const Route = createFileRoute("/year/$year")({
  validateSearch: validatePageSearch,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ params, deps }) =>
    getCatalog({ data: { year: Number(params.year), sort: "popular", page: deps.page } }),
  head: ({ params }) => {
    const title = `${params.year} Anime — Every Release | AnimeSat`;
    const description = `Browse anime series and movies released in ${params.year}, with Hindi dubbed and subbed streaming options.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `/year/${params.year}` },
      ],
      links: [{ rel: "canonical", href: `/year/${params.year}` }],
    };
  },
  component: YearPage,
});

function YearPage() {
  const data = Route.useLoaderData();
  const { page } = Route.useSearch();
  const params = Route.useParams();
  const navigate = useNavigate({ from: "/year/$year" });
  return (
    <FacetListing
      title={`Anime from ${params.year}`}
      intro={`All series and movies released in ${params.year}.`}
      items={data.items}
      total={data.total}
      page={page}
      onPage={(next) => navigate({ params, search: { page: next } })}
    />
  );
}
