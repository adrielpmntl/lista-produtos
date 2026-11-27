import { load, type CheerioAPI } from 'cheerio';
import { detectCurrency, normalizeCurrency, parsePriceToCents } from './parsePrice.ts';
import type { ExtractedPrice, ExtractResult } from './types.ts';

type JsonObject = Record<string, unknown>;

const IMAGE_META_SELECTORS = [
  'meta[property="og:image:secure_url"]',
  'meta[property="og:image"]',
  'meta[name="og:image"]',
  'meta[name="twitter:image"]',
  'meta[name="twitter:image:src"]',
  'meta[property="twitter:image"]',
];

const IMAGE_ELEMENT_SELECTORS: Array<[string, string[]]> = [
  ['link[rel="image_src"]', ['href']],
  ['[itemprop="image"]', ['content', 'src', 'href']],
  ['#landingImage', ['data-old-hires', 'src']],
  ['#imgBlkFront', ['src']],
];

const PRICE_META_PAIRS: Array<[string, string]> = [
  ['meta[property="product:price:amount"]', 'meta[property="product:price:currency"]'],
  ['meta[property="og:price:amount"]', 'meta[property="og:price:currency"]'],
  ['meta[name="product:price:amount"]', 'meta[name="product:price:currency"]'],
];

const DISPLAY_PRICE_SELECTORS = [
  '#corePrice_feature_div .a-offscreen',
  '#corePriceDisplay_desktop_feature_div .a-offscreen',
  '#apex_desktop .a-offscreen',
  '#priceblock_dealprice',
  '#priceblock_ourprice',
];

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function collectJsonLdNodes($: CheerioAPI): JsonObject[] {
  const nodes: JsonObject[] = [];
  const visit = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!isObject(value)) return;
    nodes.push(value);
    if (value['@graph']) visit(value['@graph']);
    if (isObject(value.mainEntity)) visit(value.mainEntity);
    if (value.hasVariant) visit(value.hasVariant);
  };

  $('script[type="application/ld+json"]').each((_, element) => {
    const raw = $(element).text().trim();
    if (!raw) return;
    try {
      visit(JSON.parse(raw));
    } catch {
      try {
        visit(JSON.parse(raw.replace(/[\u0000-\u001f]+/g, ' ')));
      } catch {
        return;
      }
    }
  });
  return nodes;
}

function isProductNode(node: JsonObject): boolean {
  return toArray(node['@type']).some(
    (type) => typeof type === 'string' && /^(Product|ProductGroup|IndividualProduct)$/i.test(type),
  );
}

function imageFromJsonLd(value: unknown): string | null {
  for (const item of toArray(value)) {
    if (typeof item === 'string' && item.trim()) return item.trim();
    if (isObject(item)) {
      const candidate = item.contentUrl ?? item.url;
      if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
    }
  }
  return null;
}

function priceFromOffer(offer: JsonObject): ExtractedPrice | null {
  const specification = toArray(offer.priceSpecification).find(isObject);
  const rawPrice = offer.price ?? offer.lowPrice ?? specification?.price;
  const rawCurrency = offer.priceCurrency ?? specification?.priceCurrency;
  const currency = normalizeCurrency(rawCurrency);
  const amount = parsePriceToCents(rawPrice, 'machine', currency);
  if (amount === null) return null;
  return { amount, currency: currency ?? 'BRL' };
}

function priceFromJsonLd(value: unknown): ExtractedPrice | null {
  for (const offer of toArray(value)) {
    if (!isObject(offer)) continue;
    const direct = priceFromOffer(offer);
    if (direct) return direct;
    const nested = priceFromJsonLd(offer.offers);
    if (nested) return nested;
  }
  return null;
}

function resolveUrl(value: string | undefined, baseUrl: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('data:')) return null;
  try {
    const resolved = new URL(trimmed, baseUrl);
    return resolved.protocol === 'http:' || resolved.protocol === 'https:' ? resolved.href : null;
  } catch {
    return null;
  }
}

function findImage($: CheerioAPI, productNodes: JsonObject[], baseUrl: string): string | null {
  for (const node of productNodes) {
    const image = resolveUrl(imageFromJsonLd(node.image) ?? undefined, baseUrl);
    if (image) return image;
  }
  for (const selector of IMAGE_META_SELECTORS) {
    const image = resolveUrl($(selector).first().attr('content'), baseUrl);
    if (image) return image;
  }
  for (const [selector, attributes] of IMAGE_ELEMENT_SELECTORS) {
    const element = $(selector).first();
    for (const attribute of attributes) {
      const image = resolveUrl(element.attr(attribute), baseUrl);
      if (image) return image;
    }
  }
  return null;
}

function findPrice($: CheerioAPI, productNodes: JsonObject[]): ExtractedPrice | null {
  for (const node of productNodes) {
    const price = priceFromJsonLd(node.offers);
    if (price) return price;
  }

  for (const [amountSelector, currencySelector] of PRICE_META_PAIRS) {
    const currency = normalizeCurrency($(currencySelector).first().attr('content'));
    const amount = parsePriceToCents($(amountSelector).first().attr('content'), 'machine', currency);
    if (amount !== null) return { amount, currency: currency ?? 'BRL' };
  }

  const itemPrice = $('[itemprop="price"]').first();
  if (itemPrice.length) {
    const currency = normalizeCurrency(
      $('[itemprop="priceCurrency"]').first().attr('content') ?? $('[itemprop="priceCurrency"]').first().text(),
    );
    const content = itemPrice.attr('content');
    const amount = content
      ? parsePriceToCents(content, 'machine', currency)
      : parsePriceToCents(itemPrice.text(), 'display', currency ?? detectCurrency(itemPrice.text()));
    if (amount !== null) return { amount, currency: currency ?? detectCurrency(itemPrice.text()) ?? 'BRL' };
  }

  for (const selector of DISPLAY_PRICE_SELECTORS) {
    const text = $(selector).first().text().trim();
    if (!text) continue;
    const currency = detectCurrency(text);
    const amount = parsePriceToCents(text, 'display', currency);
    if (amount !== null) return { amount, currency: currency ?? 'BRL' };
  }

  return null;
}

export function parseProduct(html: string, baseUrl: string): ExtractResult {
  const $ = load(html);
  const productNodes = collectJsonLdNodes($).filter(isProductNode);
  return {
    imageUrl: findImage($, productNodes, baseUrl),
    price: findPrice($, productNodes),
  };
}
