import { createFileRoute, useNavigate, notFound } from "@tanstack/react-router";
import { getCatalog, getTaxonomyMeta } from "@/lib/catalog.functions";
import { FacetListing, validatePageSearch } from "@/components/FacetListing";

export const Route = createFileRoute("/studio/$slug")({
  validateSearch: validatePageSearch,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: async ({ params, deps }) => {
    const meta = await getTaxonomyMeta({ data: { kind: "studio", slug: params.slug } });
    if (!meta) throw notFound();
    const catalog = await getCatalog({ data: { studio: params.slug, sort: "popular", page: deps.page } });
    return { meta, catalog };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Studio not found | AnimeSat" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.meta.name} Anime — Full Studio Catalog | AnimeSat`;
    const description = `Every anime produced by ${loaderData.meta.name} available to stream on AnimeSat.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `/studio/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/studio/${params.slug}` }],
    };
  },
  component: StudioPage,
});

function StudioPage() {
  const { meta, catalog } = Route.useLoaderData();
  const { page } = Route.useSearch();
  const params = Route.useParams();
  const navigate = useNavigate({ from: "/studio/$slug" });
  return (
    <FacetListing
      title={`Anime by ${meta.name}`}
      intro={`Titles animated or produced by ${meta.name}.`}
      items={catalog.items}
      total={catalog.total}
      page={page}
      onPage={(next) => navigate({ params, search: { page: next } })}
    />
  );
}
