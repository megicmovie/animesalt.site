import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getLibrary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [watchlist, favorites, progress] = await Promise.all([
      supabase
        .from("watchlist")
        .select("created_at, anime:anime_id (id, slug, title, type, year, rating, poster_url, episode_count, season_count, languages, status, english_title)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("favorites")
        .select("created_at, anime:anime_id (id, slug, title, type, year, rating, poster_url, episode_count, season_count, languages, status, english_title)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("watch_progress")
        .select("position_seconds, duration_seconds, completed, updated_at, episode:episode_id (id, season_number, episode_number, title, thumbnail_url), anime:anime_id (id, slug, title, poster_url, type)")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(60),
    ]);
    return {
      watchlist: watchlist.data ?? [],
      favorites: favorites.data ?? [],
      progress: progress.data ?? [],
    };
  });

export const getAnimeUserState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { animeId: number }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const [watchlist, favorite, rating, progress] = await Promise.all([
      supabase.from("watchlist").select("anime_id").eq("user_id", userId).eq("anime_id", data.animeId).maybeSingle(),
      supabase.from("favorites").select("anime_id").eq("user_id", userId).eq("anime_id", data.animeId).maybeSingle(),
      supabase.from("ratings").select("score").eq("user_id", userId).eq("anime_id", data.animeId).maybeSingle(),
      supabase
        .from("watch_progress")
        .select("episode_id, position_seconds, duration_seconds, completed, episode:episode_id (season_number, episode_number)")
        .eq("user_id", userId)
        .eq("anime_id", data.animeId)
        .order("updated_at", { ascending: false })
        .limit(500),
    ]);
    return {
      inWatchlist: Boolean(watchlist.data),
      isFavorite: Boolean(favorite.data),
      score: rating.data?.score ?? null,
      progress: progress.data ?? [],
    };
  });

export const toggleWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { animeId: number; active: boolean }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.active) {
      await supabase.from("watchlist").upsert({ user_id: userId, anime_id: data.animeId });
    } else {
      await supabase.from("watchlist").delete().eq("user_id", userId).eq("anime_id", data.animeId);
    }
    return { active: data.active };
  });

export const toggleFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { animeId: number; active: boolean }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.active) {
      await supabase.from("favorites").upsert({ user_id: userId, anime_id: data.animeId });
    } else {
      await supabase.from("favorites").delete().eq("user_id", userId).eq("anime_id", data.animeId);
    }
    return { active: data.active };
  });

export const rateAnime = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { animeId: number; score: number }) => {
    if (!Number.isInteger(data.score) || data.score < 1 || data.score > 10) throw new Error("Invalid score");
    return data;
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await supabase.from("ratings").upsert({ user_id: userId, anime_id: data.animeId, score: data.score });
    return { score: data.score };
  });

export const saveProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: { animeId: number; episodeId: number; position: number; duration: number; completed?: boolean }) => data,
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await supabase.from("watch_progress").upsert({
      user_id: userId,
      anime_id: data.animeId,
      episode_id: data.episodeId,
      position_seconds: Math.max(0, Math.floor(data.position)),
      duration_seconds: Math.max(0, Math.floor(data.duration)),
      completed: data.completed ?? false,
      updated_at: new Date().toISOString(),
    });
    return { ok: true };
  });

export const postComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { animeId?: number; episodeId?: number; body: string }) => {
    const body = data.body.trim();
    if (body.length < 1 || body.length > 2000) throw new Error("Comment must be 1-2000 characters");
    return { ...data, body };
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase.from("comments").insert({
      user_id: userId,
      anime_id: data.animeId ?? null,
      episode_id: data.episodeId ?? null,
      body: data.body,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data, context }) => {
    await context.supabase.from("comments").delete().eq("id", data.id).eq("user_id", context.userId);
    return { ok: true };
  });

export const submitReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { animeId?: number; episodeId?: number; reason: string; details?: string }) => {
    const reason = data.reason.trim();
    if (reason.length < 2 || reason.length > 100) throw new Error("Invalid reason");
    const details = data.details?.trim().slice(0, 1000);
    return { ...data, reason, details };
  })
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("reports").insert({
      user_id: context.userId,
      anime_id: data.animeId ?? null,
      episode_id: data.episodeId ?? null,
      reason: data.reason,
      details: data.details || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const [anime, episodes, comments, reports] = await Promise.all([
      supabase.from("anime").select("id", { count: "exact", head: true }),
      supabase.from("episodes").select("id", { count: "exact", head: true }),
      supabase.from("comments").select("id, body, created_at, is_hidden, anime_id, episode_id").order("created_at", { ascending: false }).limit(30),
      supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(30),
    ]);
    return {
      animeCount: anime.count ?? 0,
      episodeCount: episodes.count ?? 0,
      comments: comments.data ?? [],
      reports: reports.data ?? [],
    };
  });

export const moderateComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: number; hidden: boolean }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("comments").update({ is_hidden: data.hidden }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const resolveReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: number; status: string }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("reports").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
