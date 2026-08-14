import { publicDb, ANIME_CARD_COLUMNS, type AnimeCardRow } from "./db.server";
import { PAGE_SIZE, clampPage } from "./site";

export type CatalogFilters = {
  q?: string;
  genre?: string;
  year?: number;
  studio?: string;
  type?: string;
  status?: string;
  language?: string;
  sort?: string;
  page?: number;
};

const SORTS: Record<string, { column: string; ascending: boolean }> = {
  popular: { column: "popularity", ascending: false },
  rating: { column: "rating", ascending: false },
  newest: { column: "year", ascending: false },
  oldest: { column: "year", ascending: true },
  updated: { column: "updated_at", ascending: false },
  title: { column: "title", ascending: true },
};

export async function queryCatalog(filters: CatalogFilters) {
  const db = publicDb();
  const page = clampPage(filters.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;
  const sort = SORTS[filters.sort ?? "popular"] ?? SORTS["popular"]!;

  let animeIds: number[] | null = null;

  if (filters.genre) {
    const { data: genre } = await db.from("genres").select("id").eq("slug", filters.genre).maybeSingle();
    if (!genre) return { items: [] as AnimeCardRow[], total: 0, page };
    const { data } = await db.from("anime_genres").select("anime_id").eq("genre_id", genre.id).limit(5000);
    animeIds = (data ?? []).map((r) => r.anime_id);
  }

  if (filters.studio) {
    const { data: studio } = await db.from("studios").select("id").eq("slug", filters.studio).maybeSingle();
    if (!studio) return { items: [] as AnimeCardRow[], total: 0, page };
    const { data } = await db.from("anime_studios").select("anime_id").eq("studio_id", studio.id).limit(5000);
    const ids = (data ?? []).map((r) => r.anime_id);
    animeIds = animeIds ? animeIds.filter((id) => ids.includes(id)) : ids;
  }

  if (animeIds && animeIds.length === 0) return { items: [] as AnimeCardRow[], total: 0, page };

  let query = db
    .from("anime")
    .select(ANIME_CARD_COLUMNS, { count: "estimated" })
    .eq("is_published", true);

  if (animeIds) query = query.in("id", animeIds);
  if (filters.year) query = query.eq("year", filters.year);
  if (filters.type) query = query.eq("type", filters.type);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.language) query = query.contains("languages", [filters.language]);
  if (filters.q) query = query.ilike("search_text", `%${filters.q.toLowerCase()}%`);

  const { data, count } = await query
    .order(sort.column, { ascending: sort.ascending, nullsFirst: false })
    .order("id", { ascending: true })
    .range(from, from + PAGE_SIZE - 1);

  return { items: (data ?? []) as unknown as AnimeCardRow[], total: count ?? 0, page };
}

export async function queryRail(kind: string, limit = 18) {
  const db = publicDb();
  let query = db.from("anime").select(ANIME_CARD_COLUMNS).eq("is_published", true).limit(limit);

  switch (kind) {
    case "trending":
      query = query.order("popularity", { ascending: false }).order("updated_at", { ascending: false });
      break;
    case "top-rated":
      query = query.gte("rating", 7).order("rating", { ascending: false, nullsFirst: false });
      break;
    case "recent":
      query = query.order("created_at", { ascending: false });
      break;
    case "movies":
      query = query.eq("type", "Movie").order("popularity", { ascending: false });
      break;
    case "hindi":
      query = query.contains("languages", ["Hindi Dub"]).order("updated_at", { ascending: false });
      break;
    case "new-season":
      query = query.gte("year", new Date().getFullYear() - 1).order("year", { ascending: false });
      break;
    default:
      query = query.order("popularity", { ascending: false });
  }

  const { data } = await query;
  return (data ?? []) as unknown as AnimeCardRow[];
}

export async function queryRecentEpisodes(limit = 18) {
  const db = publicDb();
  const { data } = await db
    .from("episodes")
    .select(
      "id, episode_number, season_number, title, thumbnail_url, updated_at, anime:anime_id (slug, title, poster_url, type, year, rating, languages)",
    )
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function queryAnimeDetail(slug: string) {
  const db = publicDb();
  const { data: anime } = await db
    .from("anime")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!anime) return null;

  const [seasons, titles, genres, studios] = await Promise.all([
    db.from("seasons").select("*").eq("anime_id", anime.id).order("season_number"),
    db.from("anime_titles").select("title, kind").eq("anime_id", anime.id),
    db.from("anime_genres").select("genres (id, slug, name)").eq("anime_id", anime.id),
    db.from("anime_studios").select("studios (id, slug, name)").eq("anime_id", anime.id),
  ]);

  const genreList = (genres.data ?? [])
    .map((row) => row.genres as unknown as { id: number; slug: string; name: string } | null)
    .filter(Boolean) as { id: number; slug: string; name: string }[];
  const studioList = (studios.data ?? [])
    .map((row) => row.studios as unknown as { id: number; slug: string; name: string } | null)
    .filter(Boolean) as { id: number; slug: string; name: string }[];

  let related: AnimeCardRow[] = [];
  if (genreList.length) {
    const { data: ids } = await db
      .from("anime_genres")
      .select("anime_id")
      .eq("genre_id", genreList[0]!.id)
      .neq("anime_id", anime.id)
      .limit(40);
    const relatedIds = (ids ?? []).map((r) => r.anime_id);
    if (relatedIds.length) {
      const { data } = await db
        .from("anime")
        .select(ANIME_CARD_COLUMNS)
        .in("id", relatedIds)
        .eq("is_published", true)
        .order("popularity", { ascending: false })
        .limit(12);
      related = (data ?? []) as unknown as AnimeCardRow[];
    }
  }
  if (related.length < 6) {
    const { data } = await db
      .from("anime")
      .select(ANIME_CARD_COLUMNS)
      .eq("is_published", true)
      .eq("type", anime.type)
      .neq("id", anime.id)
      .order("popularity", { ascending: false })
      .limit(12);
    related = [...related, ...((data ?? []) as unknown as AnimeCardRow[])]
      .filter((item, index, arr) => arr.findIndex((x) => x.id === item.id) === index)
      .slice(0, 12);
  }

  return {
    anime,
    seasons: seasons.data ?? [],
    titles: titles.data ?? [],
    genres: genreList,
    studios: studioList,
    related,
  };
}

export async function queryEpisodes(animeId: number, seasonNumber?: number) {
  const db = publicDb();
  let query = db
    .from("episodes")
    .select("id, season_number, episode_number, title, overview, thumbnail_url")
    .eq("anime_id", animeId);
  if (seasonNumber) query = query.eq("season_number", seasonNumber);
  const { data } = await query.order("season_number").order("episode_number").limit(2000);
  return data ?? [];
}

export async function queryWatch(slug: string, seasonNumber: number, episodeNumber: number) {
  const db = publicDb();
  const { data: anime } = await db
    .from("anime")
    .select("id, slug, title, english_title, poster_url, banner_url, type, year, overview, rating, season_count, episode_count, languages")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!anime) return null;

  const { data: episode } = await db
    .from("episodes")
    .select("*")
    .eq("anime_id", anime.id)
    .eq("season_number", seasonNumber)
    .eq("episode_number", episodeNumber)
    .maybeSingle();
  if (!episode) return null;

  const [sources, subtitles, siblings] = await Promise.all([
    db
      .from("episode_sources")
      .select("id, server_name, provider, language, kind, url, quality")
      .eq("episode_id", episode.id)
      .eq("is_active", true)
      .order("priority"),
    db.from("episode_subtitles").select("*").eq("episode_id", episode.id),
    db
      .from("episodes")
      .select("season_number, episode_number, title")
      .eq("anime_id", anime.id)
      .order("season_number")
      .order("episode_number")
      .limit(2000),
  ]);

  const list = siblings.data ?? [];
  const index = list.findIndex(
    (e) => e.season_number === seasonNumber && e.episode_number === episodeNumber,
  );

  return {
    anime,
    episode,
    sources: sources.data ?? [],
    subtitles: subtitles.data ?? [],
    episodes: list,
    previous: index > 0 ? list[index - 1]! : null,
    next: index >= 0 && index < list.length - 1 ? list[index + 1]! : null,
  };
}

export async function querySuggest(term: string, limit = 8) {
  const db = publicDb();
  const value = term.trim().toLowerCase();
  if (value.length < 2) return [] as AnimeCardRow[];
  const { data } = await db
    .from("anime")
    .select(ANIME_CARD_COLUMNS)
    .eq("is_published", true)
    .ilike("search_text", `%${value}%`)
    .order("popularity", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as AnimeCardRow[];
}

export async function queryTaxonomies() {
  const db = publicDb();
  const [genres, studios, years, collections] = await Promise.all([
    db.from("genres").select("slug, name, description").order("name"),
    db.from("studios").select("slug, name").order("name").limit(60),
    db.from("anime").select("year").eq("is_published", true).not("year", "is", null).limit(2000),
    db.from("collections").select("slug, title, description, cover_url").eq("is_published", true).order("position"),
  ]);
  const yearSet = Array.from(new Set((years.data ?? []).map((r) => r.year as number))).sort((a, b) => b - a);
  return {
    genres: genres.data ?? [],
    studios: studios.data ?? [],
    years: yearSet,
    collections: collections.data ?? [],
  };
}

export async function queryCollection(slug: string) {
  const db = publicDb();
  const { data: collection } = await db
    .from("collections")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!collection) return null;
  const { data: items } = await db
    .from("collection_items")
    .select(`position, anime:anime_id (${ANIME_CARD_COLUMNS})`)
    .eq("collection_id", collection.id)
    .order("position");
  return {
    collection,
    items: (items ?? []).map((r) => r.anime).filter(Boolean) as unknown as AnimeCardRow[],
  };
}

export async function queryTaxonomyMeta(kind: "genre" | "studio", slug: string) {
  const db = publicDb();
  const table = kind === "genre" ? "genres" : "studios";
  const { data } = await db.from(table).select("slug, name, description").eq("slug", slug).maybeSingle();
  return data;
}

export async function queryComments(target: { animeId?: number; episodeId?: number }) {
  const db = publicDb();
  let query = db
    .from("comments")
    .select("id, body, created_at, user_id, profiles:user_id (display_name, avatar_url)")
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(50);
  if (target.episodeId) query = query.eq("episode_id", target.episodeId);
  else if (target.animeId) query = query.eq("anime_id", target.animeId).is("episode_id", null);
  const { data } = await query;
  return data ?? [];
}

export async function querySitemapAnime() {
  const db = publicDb();
  const { data } = await db
    .from("anime")
    .select("slug, updated_at")
    .eq("is_published", true)
    .order("id")
    .limit(5000);
  return data ?? [];
}

export async function querySitemapEpisodes(offset: number, limit: number) {
  const db = publicDb();
  const { data } = await db
    .from("episodes")
    .select("season_number, episode_number, updated_at, anime:anime_id (slug, is_published)")
    .order("id")
    .range(offset, offset + limit - 1);
  return (data ?? []).filter((row) => (row.anime as unknown as { is_published: boolean } | null)?.is_published);
}

export async function queryCounts() {
  const db = publicDb();
  const [anime, episodes] = await Promise.all([
    db.from("anime").select("id", { count: "exact", head: true }).eq("is_published", true),
    db.from("episodes").select("id", { count: "exact", head: true }),
  ]);
  return { anime: anime.count ?? 0, episodes: episodes.count ?? 0 };
}
