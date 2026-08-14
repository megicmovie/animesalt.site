export type CatalogSearch = {
  q: string;
  genre: string;
  year: number;
  type: string;
  status: string;
  language: string;
  sort: string;
  page: number;
};

export function validateCatalogSearch(input: Partial<CatalogSearch>): CatalogSearch {
  const str = (value: unknown) => (typeof value === "string" ? value.slice(0, 80) : "");
  const num = (value: unknown) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.floor(parsed) : 0;
  };
  return {
    q: str(input["q"]),
    genre: str(input["genre"]),
    year: num(input["year"]),
    type: str(input["type"]),
    status: str(input["status"]),
    language: str(input["language"]),
    sort: str(input["sort"]) || "popular",
    page: Math.max(1, num(input["page"]) || 1),
  };
}

export function toFilters(search: CatalogSearch) {
  return {
    ...(search.q ? { q: search.q } : {}),
    ...(search.genre ? { genre: search.genre } : {}),
    ...(search.year ? { year: search.year } : {}),
    ...(search.type ? { type: search.type } : {}),
    ...(search.status ? { status: search.status } : {}),
    ...(search.language ? { language: search.language } : {}),
    sort: search.sort,
    page: search.page,
  };
}

export const DEFAULT_CATALOG_SEARCH: CatalogSearch = {
  q: "",
  genre: "",
  year: 0,
  type: "",
  status: "",
  language: "",
  sort: "popular",
  page: 1,
};
