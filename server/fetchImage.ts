import { PAGE_HEADERS } from './browserHeaders.ts';

const TIMEOUT_MS = 15_000;
const MAX_BYTES = 20 * 1024 * 1024;

export interface FetchedImage {
  body: Buffer;
  contentType: string;
}

export async function fetchImage(url: string, referer: string | null): Promise<FetchedImage> {
  const headers: Record<string, string> = {
    'User-Agent': PAGE_HEADERS['User-Agent'],
    Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5',
    'Accept-Language': PAGE_HEADERS['Accept-Language'],
  };
  if (referer) headers.Referer = referer;

  const response = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const contentType = response.headers.get('content-type')?.split(';')[0].trim() ?? '';
  if (!contentType.startsWith('image/')) throw new Error('Not an image');

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_BYTES) throw new Error('Image too large');
  return { body: buffer, contentType };
}
