export type PriceStyle = 'machine' | 'display';

const SYMBOL_CURRENCIES: Array<[RegExp, string]> = [
  [/R\$/i, 'BRL'],
  [/US\$|USD/i, 'USD'],
  [/€|EUR/i, 'EUR'],
  [/£|GBP/i, 'GBP'],
  [/\$/, 'USD'],
];

const DOT_THOUSANDS_CURRENCIES = new Set(['BRL', 'EUR', 'ARS', 'CLP', 'COP']);

export function detectCurrency(text: string): string | null {
  for (const [pattern, code] of SYMBOL_CURRENCIES) {
    if (pattern.test(text)) return code;
  }
  return null;
}

export function normalizeCurrency(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(trimmed)) return trimmed;
  return detectCurrency(trimmed);
}

export function parsePriceToCents(
  value: unknown,
  style: PriceStyle = 'machine',
  currency: string | null = null,
): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : null;
  }
  if (typeof value !== 'string') return null;

  const cleaned = value.replace(/[^\d.,]/g, '');
  if (!/\d/.test(cleaned)) return null;

  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  let normalized: string;

  if (lastDot >= 0 && lastComma >= 0) {
    const decimalSeparator = lastDot > lastComma ? '.' : ',';
    const thousandsSeparator = decimalSeparator === '.' ? ',' : '.';
    normalized = cleaned.split(thousandsSeparator).join('').replace(decimalSeparator, '.');
  } else if (lastComma >= 0) {
    const parts = cleaned.split(',');
    const isDecimal = parts.length === 2 && parts[1].length <= 2;
    normalized = isDecimal ? parts.join('.') : parts.join('');
  } else if (lastDot >= 0) {
    const parts = cleaned.split('.');
    const dotIsThousands =
      parts.length > 2 ||
      (style === 'display' &&
        parts[1].length === 3 &&
        (currency === null || DOT_THOUSANDS_CURRENCIES.has(currency)));
    normalized = dotIsThousands ? parts.join('') : cleaned;
  } else {
    normalized = cleaned;
  }

  const amount = Number.parseFloat(normalized);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) : null;
}
