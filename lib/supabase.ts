import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase-ready client. Returns null when env vars are not configured,
 * in which case the MVP runs in clearly labelled local demo mode.
 * Production wiring (auth + row-level security + progress tables) is
 * documented in docs/AUTHENTICATION_GUIDE.md and docs/DATABASE_SCHEMA.md.
 */
let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && anon ? createClient(url, anon) : null;
  return client;
}

export const supabaseConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
