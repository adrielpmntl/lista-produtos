import { PAGE_HEADERS } from './browserHeaders.js';

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 6 * 1024 * 1024;

export interface FetchedPage {
  html: string;
  finalUrl: string;
}

export async function fetchPage(url: string): Promise<FetchedPage> {
  const response = await fetch(url, {
    headers: PAGE_HEADERS,
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType && !/html|xml/i.test(contentType)) throw new Error('Not an HTML page');

  const buffer = await response.arrayBuffer();
  const html = new TextDecoder('utf-8').decode(buffer.slice(0, MAX_BYTES));
  return { html, finalUrl: response.url || url };
}
