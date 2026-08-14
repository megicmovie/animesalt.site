import type { AnimeCardRow } from "@/lib/db.server";
import type { CatalogSearch } from "@/lib/search-params";
import { AnimeGrid } from "./AnimeRail";
import { AdSlot } from "./AdSlot";
import { PAGE_SIZE } from "@/lib/site";

type Options = {
  genres: { slug: string; name: string }[];
  years: number[];
};

const SORTS = [
  { value: "popular", label: "Popular" },
  { value: "updated", label: "Recently updated" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top rated" },
  { value: "title", label: "A–Z" },
];

export function CatalogView({
  items,
  total,
  search,
  options,
  onChange,
  hideFilters = [],
}: {
  items: AnimeCardRow[];
  total: number;
  search: CatalogSearch;
  options: Options;
  onChange: (next: Partial<CatalogSearch>) => void;
  hideFilters?: (keyof CatalogSearch)[];
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const show = (key: keyof CatalogSearch) => !hideFilters.includes(key);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {show("genre") ? (
          <select
            aria-label="Genre"
            value={search.genre}
            onChange={(event) => onChange({ genre: event.target.value, page: 1 })}
            className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
          >
            <option value="">All genres</option>
            {options.genres.map((genre) => (
              <option key={genre.slug} value={genre.slug}>{genre.name}</option>
            ))}
          </select>
        ) : null}

        {show("year") ? (
          <select
            aria-label="Year"
            value={search.year || ""}
            onChange={(event) => onChange({ year: Number(event.target.value) || 0, page: 1 })}
            className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
          >
            <option value="">Any year</option>
            {options.years.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        ) : null}

        {show("type") ? (
          <select
            aria-label="Type"
            value={search.type}
            onChange={(event) => onChange({ type: event.target.value, page: 1 })}
            className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
          >
            <option value="">Series &amp; movies</option>
            <option value="Series">Series</option>
            <option value="Movie">Movies</option>
          </select>
        ) : null}

        {show("language") ? (
          <select
            aria-label="Audio"
            value={search.language}
            onChange={(event) => onChange({ language: event.target.value, page: 1 })}
            className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
          >
            <option value="">Any audio</option>
            <option value="Hindi Dub">Hindi dub</option>
            <option value="English Dub">English dub</option>
            <option value="Japanese">Japanese (subbed)</option>
          </select>
        ) : null}

        <select
          aria-label="Sort by"
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: 1 })}
          className="h-9 rounded-full border border-border bg-surface px-3 text-sm"
        >
          {SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>{sort.label}</option>
          ))}
        </select>
      </div>

      {items.length ? (
        <>
          <AnimeGrid items={items} />
          <AdSlot placement="listing-inline" />
          <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={search.page <= 1}
              onClick={() => onChange({ page: search.page - 1 })}
              className="rounded-full border border-border px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-muted-foreground">
              Page {search.page} of {pages}
            </span>
            <button
              type="button"
              disabled={search.page >= pages}
              onClick={() => onChange({ page: search.page + 1 })}
              className="rounded-full border border-border px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        </>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-10 text-center">
          <p className="font-medium">No titles matched these filters.</p>
          <p className="mt-1 text-sm text-muted-foreground">Try clearing a filter or searching a different name.</p>
        </div>
      )}
    </div>
  );
}
