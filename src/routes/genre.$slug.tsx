import { createFileRoute, useNavigate, notFound } from "@tanstack/react-router";
import { getCatalog, getTaxonomyMeta } from "@/lib/catalog.functions";
import { FacetListing, validatePageSearch } from "@/components/FacetListing";

export const Route = createFileRoute("/genre/$slug")({
  validateSearch: validatePageSearch,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: async ({ params, deps }) => {
    const meta = await getTaxonomyMeta({ data: { kind: "genre", slug: params.slug } });
    if (!meta) throw notFound();
    const catalog = await getCatalog({ data: { genre: params.slug, sort: "popular", page: deps.page } });
    return { meta, catalog };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Genre not found | AnimeSat" }, { name: "robots", content: "noindex" }] };
    const name = loaderData.meta.name;
    const title = `${name} Anime — Watch Online Free | AnimeSat`;
    const description = `Watch the best ${name.toLowerCase()} anime series and movies online, with Hindi dub, English dub and subbed servers.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `/genre/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/genre/${params.slug}` }],
    };
  },
  component: GenrePage,
});

function GenrePage() {
  const { meta, catalog } = Route.useLoaderData();
  const { page } = Route.useSearch();
  const params = Route.useParams();
  const navigate = useNavigate({ from: "/genre/$slug" });
  return (
    <FacetListing
      title={`${meta.name} anime`}
      intro={meta.description || `Every ${meta.name.toLowerCase()} anime in the AnimeSat library, sorted by popularity.`}
      items={catalog.items}
      total={catalog.total}
      page={page}
      onPage={(next) => navigate({ params, search: { page: next } })}
    />
  );
}
