export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      anime: {
        Row: {
          banner_url: string | null
          created_at: string
          english_title: string | null
          episode_count: number
          id: number
          is_featured: boolean
          is_published: boolean
          japanese_title: string | null
          languages: string[]
          logo_url: string | null
          overview: string | null
          popularity: number
          poster_url: string | null
          rating: number | null
          search_text: string | null
          season_count: number
          slug: string
          status: string
          title: string
          tmdb_id: number | null
          type: string
          updated_at: string
          year: number | null
        }
        Insert: {
          banner_url?: string | null
          created_at?: string
          english_title?: string | null
          episode_count?: number
          id?: number
          is_featured?: boolean
          is_published?: boolean
          japanese_title?: string | null
          languages?: string[]
          logo_url?: string | null
          overview?: string | null
          popularity?: number
          poster_url?: string | null
          rating?: number | null
          search_text?: string | null
          season_count?: number
          slug: string
          status?: string
          title: string
          tmdb_id?: number | null
          type?: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          banner_url?: string | null
          created_at?: string
          english_title?: string | null
          episode_count?: number
          id?: number
          is_featured?: boolean
          is_published?: boolean
          japanese_title?: string | null
          languages?: string[]
          logo_url?: string | null
          overview?: string | null
          popularity?: number
          poster_url?: string | null
          rating?: number | null
          search_text?: string | null
          season_count?: number
          slug?: string
          status?: string
          title?: string
          tmdb_id?: number | null
          type?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      anime_genres: {
        Row: {
          anime_id: number
          genre_id: number
        }
        Insert: {
          anime_id: number
          genre_id: number
        }
        Update: {
          anime_id?: number
          genre_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "anime_genres_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anime_genres_genre_id_fkey"
            columns: ["genre_id"]
            isOneToOne: false
            referencedRelation: "genres"
            referencedColumns: ["id"]
          },
        ]
      }
      anime_studios: {
        Row: {
          anime_id: number
          studio_id: number
        }
        Insert: {
          anime_id: number
          studio_id: number
        }
        Update: {
          anime_id?: number
          studio_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "anime_studios_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anime_studios_studio_id_fkey"
            columns: ["studio_id"]
            isOneToOne: false
            referencedRelation: "studios"
            referencedColumns: ["id"]
          },
        ]
      }
      anime_titles: {
        Row: {
          anime_id: number
          id: number
          kind: string
          title: string
        }
        Insert: {
          anime_id: number
          id?: number
          kind?: string
          title: string
        }
        Update: {
          anime_id?: number
          id?: number
          kind?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "anime_titles_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_items: {
        Row: {
          anime_id: number
          collection_id: number
          position: number
        }
        Insert: {
          anime_id: number
          collection_id: number
          position?: number
        }
        Update: {
          anime_id?: number
          collection_id?: number
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "collection_items_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_items_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          cover_url: string | null
          description: string | null
          id: number
          is_published: boolean
          position: number
          slug: string
          title: string
        }
        Insert: {
          cover_url?: string | null
          description?: string | null
          id?: number
          is_published?: boolean
          position?: number
          slug: string
          title: string
        }
        Update: {
          cover_url?: string | null
          description?: string | null
          id?: number
          is_published?: boolean
          position?: number
          slug?: string
          title?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          anime_id: number | null
          body: string
          created_at: string
          episode_id: number | null
          id: number
          is_hidden: boolean
          parent_id: number | null
          user_id: string
        }
        Insert: {
          anime_id?: number | null
          body: string
          created_at?: string
          episode_id?: number | null
          id?: number
          is_hidden?: boolean
          parent_id?: number | null
          user_id: string
        }
        Update: {
          anime_id?: number | null
          body?: string
          created_at?: string
          episode_id?: number | null
          id?: number
          is_hidden?: boolean
          parent_id?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_sources: {
        Row: {
          episode_id: number
          id: number
          is_active: boolean
          kind: string
          language: string
          priority: number
          provider: string
          quality: string | null
          server_name: string
          url: string
        }
        Insert: {
          episode_id: number
          id?: number
          is_active?: boolean
          kind?: string
          language?: string
          priority?: number
          provider: string
          quality?: string | null
          server_name: string
          url: string
        }
        Update: {
          episode_id?: number
          id?: number
          is_active?: boolean
          kind?: string
          language?: string
          priority?: number
          provider?: string
          quality?: string | null
          server_name?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_sources_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_subtitles: {
        Row: {
          episode_id: number
          id: number
          is_default: boolean
          label: string
          language: string
          url: string
        }
        Insert: {
          episode_id: number
          id?: number
          is_default?: boolean
          label: string
          language: string
          url: string
        }
        Update: {
          episode_id?: number
          id?: number
          is_default?: boolean
          label?: string
          language?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_subtitles_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      episodes: {
        Row: {
          air_date: string | null
          anime_id: number
          created_at: string
          episode_number: number
          id: number
          overview: string | null
          runtime_minutes: number | null
          season_id: number
          season_number: number
          thumbnail_url: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          air_date?: string | null
          anime_id: number
          created_at?: string
          episode_number: number
          id?: number
          overview?: string | null
          runtime_minutes?: number | null
          season_id: number
          season_number: number
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          air_date?: string | null
          anime_id?: number
          created_at?: string
          episode_number?: number
          id?: number
          overview?: string | null
          runtime_minutes?: number | null
          season_id?: number
          season_number?: number
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "episodes_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          anime_id: number
          created_at: string
          user_id: string
        }
        Insert: {
          anime_id: number
          created_at?: string
          user_id: string
        }
        Update: {
          anime_id?: number
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
        ]
      }
      genres: {
        Row: {
          description: string | null
          id: number
          name: string
          slug: string
        }
        Insert: {
          description?: string | null
          id?: number
          name: string
          slug: string
        }
        Update: {
          description?: string | null
          id?: number
          name?: string
          slug?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      ratings: {
        Row: {
          anime_id: number
          created_at: string
          score: number
          user_id: string
        }
        Insert: {
          anime_id: number
          created_at?: string
          score: number
          user_id: string
        }
        Update: {
          anime_id?: number
          created_at?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ratings_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          anime_id: number | null
          comment_id: number | null
          created_at: string
          details: string | null
          episode_id: number | null
          id: number
          reason: string
          status: string
          user_id: string | null
        }
        Insert: {
          anime_id?: number | null
          comment_id?: number | null
          created_at?: string
          details?: string | null
          episode_id?: number | null
          id?: number
          reason: string
          status?: string
          user_id?: string | null
        }
        Update: {
          anime_id?: number | null
          comment_id?: number | null
          created_at?: string
          details?: string | null
          episode_id?: number | null
          id?: number
          reason?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          anime_id: number
          episode_count: number
          id: number
          overview: string | null
          poster_url: string | null
          season_number: number
          title: string | null
        }
        Insert: {
          anime_id: number
          episode_count?: number
          id?: number
          overview?: string | null
          poster_url?: string | null
          season_number: number
          title?: string | null
        }
        Update: {
          anime_id?: number
          episode_count?: number
          id?: number
          overview?: string | null
          poster_url?: string | null
          season_number?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seasons_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
        ]
      }
      studios: {
        Row: {
          description: string | null
          id: number
          name: string
          slug: string
        }
        Insert: {
          description?: string | null
          id?: number
          name: string
          slug: string
        }
        Update: {
          description?: string | null
          id?: number
          name?: string
          slug?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      watch_progress: {
        Row: {
          anime_id: number
          completed: boolean
          duration_seconds: number
          episode_id: number
          position_seconds: number
          updated_at: string
          user_id: string
        }
        Insert: {
          anime_id: number
          completed?: boolean
          duration_seconds?: number
          episode_id: number
          position_seconds?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          anime_id?: number
          completed?: boolean
          duration_seconds?: number
          episode_id?: number
          position_seconds?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_progress_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "watch_progress_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      watchlist: {
        Row: {
          anime_id: number
          created_at: string
          user_id: string
        }
        Insert: {
          anime_id: number
          created_at?: string
          user_id: string
        }
        Update: {
          anime_id?: number
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlist_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
