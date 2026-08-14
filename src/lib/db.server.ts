import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type Db = ReturnType<typeof publicDb>;

/** Publishable-key server client for public, read-only catalog data (RLS applies as anon). */
export function publicDb() {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"]!;
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"]!;

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const ANIME_CARD_COLUMNS =
  "id, slug, title, english_title, type, year, rating, poster_url, episode_count, season_count, languages, status";

export type AnimeCardRow = {
  id: number;
  slug: string;
  title: string;
  english_title: string | null;
  type: string;
  year: number | null;
  rating: number | null;
  poster_url: string | null;
  episode_count: number;
  season_count: number;
  languages: string[];
  status: string;
};
