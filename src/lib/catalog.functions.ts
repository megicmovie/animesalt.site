import { createServerFn } from "@tanstack/react-start";
import {
  queryAnimeDetail,
  queryCatalog,
  queryCollection,
  queryComments,
  queryCounts,
  queryEpisodes,
  queryRail,
  queryRecentEpisodes,
  querySitemapAnime,
  querySitemapEpisodes,
  querySuggest,
  queryTaxonomies,
  queryTaxonomyMeta,
  queryWatch,
  type CatalogFilters,
} from "./catalog.server";

export const getCatalog = createServerFn({ method: "GET" })
  .inputValidator((data: CatalogFilters) => data)
  .handler(async ({ data }) => queryCatalog(data));

export const getRail = createServerFn({ method: "GET" })
  .inputValidator((data: { kind: string; limit?: number }) => data)
  .handler(async ({ data }) => queryRail(data.kind, data.limit));

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const [trending, popular, topRated, recent, movies, hindi, updates, taxonomies, counts] =
    await Promise.all([
      queryRail("trending", 18),
      queryRail("popular", 18),
      queryRail("top-rated", 18),
      queryRail("recent", 18),
      queryRail("movies", 18),
      queryRail("hindi", 18),
      queryRecentEpisodes(18),
      queryTaxonomies(),
      queryCounts(),
    ]);
  return { trending, popular, topRated, recent, movies, hindi, updates, taxonomies, counts };
});

export const getAnimeDetail = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const detail = await queryAnimeDetail(data.slug);
    if (!detail) return null;
    const episodes = await queryEpisodes(detail.anime.id);
    return { ...detail, episodes };
  });

export const getWatchData = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string; season: number; episode: number }) => data)
  .handler(async ({ data }) => queryWatch(data.slug, data.season, data.episode));

export const getSuggestions = createServerFn({ method: "GET" })
  .inputValidator((data: { term: string }) => data)
  .handler(async ({ data }) => querySuggest(data.term));

export const getTaxonomies = createServerFn({ method: "GET" }).handler(async () => queryTaxonomies());

export const getTaxonomyMeta = createServerFn({ method: "GET" })
  .inputValidator((data: { kind: "genre" | "studio"; slug: string }) => data)
  .handler(async ({ data }) => queryTaxonomyMeta(data.kind, data.slug));

export const getCollection = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => data)
  .handler(async ({ data }) => queryCollection(data.slug));

export const getComments = createServerFn({ method: "GET" })
  .inputValidator((data: { animeId?: number; episodeId?: number }) => data)
  .handler(async ({ data }) => queryComments(data));

export const getSitemapAnime = createServerFn({ method: "GET" }).handler(async () => querySitemapAnime());

export const getSitemapEpisodes = createServerFn({ method: "GET" })
  .inputValidator((data: { offset: number; limit: number }) => data)
  .handler(async ({ data }) => querySitemapEpisodes(data.offset, data.limit));
