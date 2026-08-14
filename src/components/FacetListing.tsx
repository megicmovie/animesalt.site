import type { AnimeCardRow } from "@/lib/db.server";
import { AnimeGrid } from "./AnimeRail";
import { AdSlot } from "./AdSlot";
import { PAGE_SIZE } from "@/lib/site";

export function FacetListing({
  title,
  intro,
  items,
  total,
  page,
  onPage,
}: {
  title: string;
  intro: string;
  items: AnimeCardRow[];
  total: number;
  page: number;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{intro}</p>
      <div className="mt-6 space-y-6">
        {items.length ? (
          <>
            <AnimeGrid items={items} />
            <AdSlot placement="listing-inline" />
            <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPage(page - 1)}
                className="rounded-full border border-border px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
              <button
                type="button"
                disabled={page >= pages}
                onClick={() => onPage(page + 1)}
                className="rounded-full border border-border px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          </>
        ) : (
          <p className="rounded-xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
            Nothing here yet — check back soon.
          </p>
        )}
      </div>
    </div>
  );
}

export function validatePageSearch(input: { page?: number }) {
  const page = Number(input["page"]);
  return { page: Number.isFinite(page) && page > 0 ? Math.floor(page) : 1 };
}
