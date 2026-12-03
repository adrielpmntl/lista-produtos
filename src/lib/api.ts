import { getSupabase } from './supabase';

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await getSupabase().auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface ExtractedPrice {
  amount: number;
  currency: string;
}

export interface ExtractResponse {
  imageUrl: string | null;
  price: ExtractedPrice | null;
}

export async function requestExtraction(url: string, signal: AbortSignal): Promise<ExtractResponse> {
  const response = await fetch(`/api/extract?url=${encodeURIComponent(url)}`, {
    signal,
    headers: await authHeaders(),
  });
  if (!response.ok) throw new Error(`Extraction failed: ${response.status}`);
  return (await response.json()) as ExtractResponse;
}

export async function requestImage(url: string, referer: string | null, signal?: AbortSignal): Promise<Blob> {
  const params = new URLSearchParams({ url });
  if (referer) params.set('referer', referer);
  const response = await fetch(`/api/image?${params.toString()}`, { signal, headers: await authHeaders() });
  if (!response.ok) throw new Error(`Image failed: ${response.status}`);
  return response.blob();
}
