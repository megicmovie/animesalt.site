
CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE,
  display_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_public_read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_own_insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_own_update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_roles_own_read" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)), NEW.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.genres (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text
);
CREATE TABLE public.studios (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text
);

CREATE TABLE public.anime (
  id bigserial PRIMARY KEY,
  tmdb_id bigint UNIQUE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  english_title text,
  japanese_title text,
  type text NOT NULL DEFAULT 'Series',
  year int,
  status text NOT NULL DEFAULT 'released',
  overview text,
  rating numeric(3,1),
  popularity numeric NOT NULL DEFAULT 0,
  poster_url text,
  banner_url text,
  logo_url text,
  languages text[] NOT NULL DEFAULT '{}',
  season_count int NOT NULL DEFAULT 0,
  episode_count int NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  search_text text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX anime_year_idx ON public.anime(year);
CREATE INDEX anime_type_idx ON public.anime(type);
CREATE INDEX anime_status_idx ON public.anime(status);
CREATE INDEX anime_popularity_idx ON public.anime(popularity DESC);
CREATE INDEX anime_rating_idx ON public.anime(rating DESC NULLS LAST);
CREATE INDEX anime_updated_idx ON public.anime(updated_at DESC);
CREATE INDEX anime_search_trgm ON public.anime USING gin (search_text extensions.gin_trgm_ops);
CREATE TRIGGER anime_updated BEFORE UPDATE ON public.anime FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.anime_titles (
  id bigserial PRIMARY KEY,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  title text NOT NULL,
  kind text NOT NULL DEFAULT 'alternative'
);
CREATE INDEX anime_titles_anime_idx ON public.anime_titles(anime_id);
CREATE INDEX anime_titles_title_trgm ON public.anime_titles USING gin (title extensions.gin_trgm_ops);

CREATE TABLE public.anime_genres (
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  genre_id int NOT NULL REFERENCES public.genres(id) ON DELETE CASCADE,
  PRIMARY KEY (anime_id, genre_id)
);
CREATE INDEX anime_genres_genre_idx ON public.anime_genres(genre_id);

CREATE TABLE public.anime_studios (
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  studio_id int NOT NULL REFERENCES public.studios(id) ON DELETE CASCADE,
  PRIMARY KEY (anime_id, studio_id)
);
CREATE INDEX anime_studios_studio_idx ON public.anime_studios(studio_id);

CREATE TABLE public.seasons (
  id bigserial PRIMARY KEY,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  season_number int NOT NULL,
  title text,
  overview text,
  poster_url text,
  episode_count int NOT NULL DEFAULT 0,
  UNIQUE (anime_id, season_number)
);

CREATE TABLE public.episodes (
  id bigserial PRIMARY KEY,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  season_id bigint NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  season_number int NOT NULL,
  episode_number int NOT NULL,
  title text,
  overview text,
  thumbnail_url text,
  runtime_minutes int,
  air_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (anime_id, season_number, episode_number)
);
CREATE INDEX episodes_anime_idx ON public.episodes(anime_id, season_number, episode_number);
CREATE INDEX episodes_updated_idx ON public.episodes(updated_at DESC);
CREATE TRIGGER episodes_updated BEFORE UPDATE ON public.episodes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.episode_sources (
  id bigserial PRIMARY KEY,
  episode_id bigint NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  server_name text NOT NULL,
  provider text NOT NULL,
  language text NOT NULL DEFAULT 'Hindi Dub',
  kind text NOT NULL DEFAULT 'embed',
  url text NOT NULL,
  quality text,
  priority int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true
);
CREATE INDEX episode_sources_episode_idx ON public.episode_sources(episode_id);

CREATE TABLE public.episode_subtitles (
  id bigserial PRIMARY KEY,
  episode_id bigint NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  language text NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  is_default boolean NOT NULL DEFAULT false
);
CREATE INDEX episode_subtitles_episode_idx ON public.episode_subtitles(episode_id);

CREATE TABLE public.collections (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  cover_url text,
  is_published boolean NOT NULL DEFAULT true,
  position int NOT NULL DEFAULT 0
);
CREATE TABLE public.collection_items (
  collection_id int NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, anime_id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['genres','studios','anime','anime_titles','anime_genres','anime_studios','seasons','episodes','episode_sources','episode_subtitles','collections','collection_items']
  LOOP
    EXECUTE format('GRANT SELECT ON public.%I TO anon;', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role;', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT USING (true);', t||'_public_read', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(),''admin'')) WITH CHECK (public.has_role(auth.uid(),''admin''));', t||'_admin_write', t);
  END LOOP;
END $$;

CREATE TABLE public.watchlist (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, anime_id)
);
CREATE TABLE public.favorites (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, anime_id)
);
CREATE TABLE public.watch_progress (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  episode_id bigint NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  position_seconds int NOT NULL DEFAULT 0,
  duration_seconds int NOT NULL DEFAULT 0,
  completed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, episode_id)
);
CREATE INDEX watch_progress_user_idx ON public.watch_progress(user_id, updated_at DESC);
CREATE TABLE public.ratings (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anime_id bigint NOT NULL REFERENCES public.anime(id) ON DELETE CASCADE,
  score int NOT NULL CHECK (score BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, anime_id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['watchlist','favorites','watch_progress','ratings']
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role;', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);', t||'_own', t);
  END LOOP;
END $$;
GRANT SELECT ON public.ratings TO anon;
CREATE POLICY "ratings_public_read" ON public.ratings FOR SELECT USING (true);

CREATE TABLE public.comments (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anime_id bigint REFERENCES public.anime(id) ON DELETE CASCADE,
  episode_id bigint REFERENCES public.episodes(id) ON DELETE CASCADE,
  parent_id bigint REFERENCES public.comments(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_anime_idx ON public.comments(anime_id, created_at DESC);
CREATE INDEX comments_episode_idx ON public.comments(episode_id, created_at DESC);
GRANT SELECT ON public.comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.comments TO authenticated;
GRANT ALL ON public.comments TO service_role;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "comments_public_read" ON public.comments FOR SELECT USING (is_hidden = false);
CREATE POLICY "comments_own_insert" ON public.comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "comments_own_update" ON public.comments FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "comments_own_delete" ON public.comments FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "comments_mod_all" ON public.comments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));

CREATE TABLE public.reports (
  id bigserial PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  anime_id bigint REFERENCES public.anime(id) ON DELETE CASCADE,
  episode_id bigint REFERENCES public.episodes(id) ON DELETE CASCADE,
  comment_id bigint REFERENCES public.comments(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 2 AND 100),
  details text CHECK (details IS NULL OR char_length(details) <= 1000),
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT, SELECT, UPDATE ON public.reports TO authenticated;
GRANT ALL ON public.reports TO service_role;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reports_insert" ON public.reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reports_own_read" ON public.reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "reports_mod_all" ON public.reports FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
