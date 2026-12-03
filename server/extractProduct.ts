import { fetchPage } from './fetchPage.js';
import { parseProduct } from './parseProduct.js';
import type { ExtractResult } from './types.js';

export async function extractProduct(url: string): Promise<ExtractResult> {
  const page = await fetchPage(url);
  return parseProduct(page.html, page.finalUrl);
}
