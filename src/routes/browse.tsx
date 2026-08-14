import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getCatalog, getTaxonomies } from "@/lib/catalog.functions";
import { validateCatalogSearch, toFilters, type CatalogSearch } from "@/lib/search-params";
import { CatalogView } from "@/components/CatalogView";

export const Route = createFileRoute("/browse")({
  validateSearch: validateCatalogSearch,
  loaderDeps: ({ search }) => toFilters(search),
  loader: async ({ deps }) => {
    const [catalog, taxonomies] = await Promise.all([getCatalog({ data: deps }), getTaxonomies()]);
    return { catalog, taxonomies };
  },
  head: () => ({
    meta: [
      { title: "Browse All Anime — Filter by Genre, Year & Audio | AnimeSat" },
      {
        name: "description",
        content:
          "Browse the full AnimeSat catalog. Filter anime by genre, release year, type and Hindi or English audio, then sort by popularity or rating.",
      },
      { property: "og:title", content: "Browse All Anime | AnimeSat" },
      { property: "og:description", content: "Filter anime by genre, year, type and audio language." },
      { property: "og:url", content: "/browse" },
    ],
    links: [{ rel: "canonical", href: "/browse" }],
  }),
  component: Browse,
});

function Browse() {
  const { catalog, taxonomies } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/browse" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-black sm:text-3xl">Browse anime</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {catalog.total.toLocaleString()} titles available. Filter and sort to find your next watch.
      </p>
      <div className="mt-6">
        <CatalogView
          items={catalog.items}
          total={catalog.total}
          search={search}
          options={taxonomies}
          onChange={(next: Partial<CatalogSearch>) =>
            navigate({ search: (prev) => ({ ...prev, ...next }) })
          }
        />
      </div>
    </div>
  );
}
