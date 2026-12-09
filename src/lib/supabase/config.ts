export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False on preview deploys and local setups without the Supabase keys; the app then runs on sample data without sign-in. */
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
