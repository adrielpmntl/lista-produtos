import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function normalizeProjectUrl(value: string | undefined): string | undefined {
  return value
    ?.trim()
    .replace(/\/+$/, '')
    .replace(/\/(rest|auth|storage)\/v1$/, '');
}

const url = normalizeProjectUrl(import.meta.env.VITE_SUPABASE_URL);
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const IMAGE_BUCKET = 'product-images';

export const isSupabaseConfigured = Boolean(url && key);

const client: SupabaseClient | null = url && key ? createClient(url, key) : null;

export function getSupabase(): SupabaseClient {
  if (!client) throw new Error('Supabase is not configured');
  return client;
}
