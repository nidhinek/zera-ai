import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const hasRealUrl =
  rawUrl.startsWith('https://') &&
  !rawUrl.includes('YOUR_PROJECT_REF');

const hasRealKey =
  rawAnonKey.length > 20 &&
  !rawAnonKey.includes('YOUR_SUPABASE_ANON_PUBLIC_KEY');

export const isSupabaseConfigured = hasRealUrl && hasRealKey;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
