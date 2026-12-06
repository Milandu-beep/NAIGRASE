export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "";

/** Sans variables Supabase, la vitrine tourne avec des données de démonstration. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
