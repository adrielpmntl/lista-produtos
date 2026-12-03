import { isAuthorized, type SupabaseConfig } from './auth.js';
import { extractProduct } from './extractProduct.js';
import { fetchImage } from './fetchImage.js';

function json(status: number, payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function readHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

async function guard(request: Request, config: SupabaseConfig | null): Promise<Response | null> {
  if (!config) return json(500, { error: 'not_configured' });
  if (!(await isAuthorized(request, config))) return json(401, { error: 'unauthorized' });
  return null;
}

export async function handleExtractRequest(request: Request, config: SupabaseConfig | null): Promise<Response> {
  const denied = await guard(request, config);
  if (denied) return denied;

  const url = readHttpUrl(new URL(request.url).searchParams.get('url'));
  if (!url) return json(400, { error: 'invalid_url' });
  try {
    return json(200, await extractProduct(url));
  } catch {
    return json(502, { error: 'unreachable' });
  }
}

export async function handleImageRequest(request: Request, config: SupabaseConfig | null): Promise<Response> {
  const denied = await guard(request, config);
  if (denied) return denied;

  const params = new URL(request.url).searchParams;
  const url = readHttpUrl(params.get('url'));
  if (!url) return json(400, { error: 'invalid_url' });
  try {
    const image = await fetchImage(url, readHttpUrl(params.get('referer')));
    return new Response(new Uint8Array(image.body), {
      status: 200,
      headers: { 'Content-Type': image.contentType, 'Cache-Control': 'no-store' },
    });
  } catch {
    return json(502, { error: 'unreachable' });
  }
}
