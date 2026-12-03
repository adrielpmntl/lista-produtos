import { getSupabase, IMAGE_BUCKET } from './supabase';

const blobs = new Map<string, Promise<Blob>>();
const urls = new Map<string, string>();

export function loadImageBlob(path: string): Promise<Blob> {
  const cached = blobs.get(path);
  if (cached) return cached;
  const request = getSupabase()
    .storage.from(IMAGE_BUCKET)
    .download(path)
    .then(({ data, error }) => {
      if (error || !data) throw error ?? new Error('Image download failed');
      return data;
    });
  request.catch(() => blobs.delete(path));
  blobs.set(path, request);
  return request;
}

export async function loadImageUrl(path: string): Promise<string> {
  const existing = urls.get(path);
  if (existing) return existing;
  const blob = await loadImageBlob(path);
  const created = urls.get(path) ?? URL.createObjectURL(blob);
  urls.set(path, created);
  return created;
}

export function primeImage(path: string, blob: Blob): void {
  blobs.set(path, Promise.resolve(blob));
}

export function clearImageCache(): void {
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls.clear();
  blobs.clear();
}
