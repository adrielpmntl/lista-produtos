import { requestExtraction, requestImage } from './api';
import { optimizeImage } from './image';

export type PriceIssue =
  | { kind: 'missing' }
  | { kind: 'unreachable' }
  | { kind: 'foreign'; amount: number; currency: string };

export interface ExtractionOutcome {
  image: Blob | null;
  price: number | null;
  priceIssue: PriceIssue | null;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

async function loadImage(imageUrl: string, pageUrl: string, signal: AbortSignal): Promise<Blob | null> {
  try {
    const raw = await requestImage(imageUrl, pageUrl, signal);
    return await optimizeImage(raw);
  } catch (error) {
    if (isAbortError(error)) throw error;
    return null;
  }
}

export async function extractFromUrl(url: string, signal: AbortSignal): Promise<ExtractionOutcome> {
  let data;
  try {
    data = await requestExtraction(url, signal);
  } catch (error) {
    if (isAbortError(error)) throw error;
    return { image: null, price: null, priceIssue: { kind: 'unreachable' } };
  }

  const image = data.imageUrl ? await loadImage(data.imageUrl, url, signal) : null;

  if (!data.price) return { image, price: null, priceIssue: { kind: 'missing' } };
  if (data.price.currency !== 'BRL') {
    return {
      image,
      price: null,
      priceIssue: { kind: 'foreign', amount: data.price.amount, currency: data.price.currency },
    };
  }
  return { image, price: data.price.amount, priceIssue: null };
}
