import { fetchPage } from './fetchPage.ts';
import { parseProduct } from './parseProduct.ts';
import { renderPage } from './renderPage.ts';
import type { ExtractResult } from './types.ts';

function isComplete(result: ExtractResult): boolean {
  return result.imageUrl !== null && result.price !== null;
}

function merge(primary: ExtractResult, secondary: ExtractResult): ExtractResult {
  return {
    imageUrl: primary.imageUrl ?? secondary.imageUrl,
    price: primary.price ?? secondary.price,
  };
}

export async function extractProduct(url: string): Promise<ExtractResult> {
  let result: ExtractResult = { imageUrl: null, price: null };
  let fetched = false;

  try {
    const page = await fetchPage(url);
    result = parseProduct(page.html, page.finalUrl);
    fetched = true;
  } catch {
    fetched = false;
  }

  if (isComplete(result)) return result;

  try {
    const page = await renderPage(url);
    return merge(result, parseProduct(page.html, page.finalUrl));
  } catch (error) {
    if (fetched) return result;
    throw error;
  }
}
