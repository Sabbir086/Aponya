import { createClient } from "@supabase/supabase-js";

/**
 * Stateless public Supabase client using only the public anon key.
 * Safe for public Server Components; enforces all PostgreSQL RLS policies
 * and never uses cookies or service_role credentials.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
