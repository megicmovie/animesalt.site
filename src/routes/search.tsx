import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getCatalog, getTaxonomies } from "@/lib/catalog.functions";
import { validateCatalogSearch, toFilters, type CatalogSearch } from "@/lib/search-params";
import { CatalogView } from "@/components/CatalogView";
import { SearchBox } from "@/components/SearchBox";

export const Route = createFileRoute("/search")({
  validateSearch: validateCatalogSearch,
  loaderDeps: ({ search }) => toFilters(search),
  loader: async ({ deps }) => {
    const [catalog, taxonomies] = await Promise.all([getCatalog({ data: deps }), getTaxonomies()]);
    return { catalog, taxonomies };
  },
  head: ({ loaderData }) => {
    const title = "Search Anime — Find Series & Movies | AnimeSat";
    return {
      meta: [
        { title },
        {
          name: "description",
          content: `Search ${(loaderData?.catalog.total ?? 0).toLocaleString()} anime series and movies on AnimeSat by title, including Hindi dubbed releases.`,
        },
        { property: "og:title", content: title },
        { property: "og:description", content: "Search anime series and movies on AnimeSat." },
        { property: "og:url", content: "/search" },
        { name: "robots", content: "noindex, follow" },
      ],
      links: [{ rel: "canonical", href: "/search" }],
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const { catalog, taxonomies } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-black sm:text-3xl">
        {search.q ? `Search results for “${search.q}”` : "Search anime"}
      </h1>
      <div className="mt-4 max-w-xl">
        <SearchBox />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{catalog.total.toLocaleString()} matching titles</p>
      <div className="mt-6">
        <CatalogView
          items={catalog.items}
          total={catalog.total}
          search={search}
          options={taxonomies}
          onChange={(next: Partial<CatalogSearch>) => navigate({ search: (prev) => ({ ...prev, ...next }) })}
        />
      </div>
    </div>
  );
}
