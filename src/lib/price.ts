const brlFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const CURRENCY_NAMES: Record<string, string> = {
  USD: 'dólar',
  EUR: 'euro',
  GBP: 'libra',
  ARS: 'peso argentino',
  CAD: 'dólar canadense',
  AUD: 'dólar australiano',
  JPY: 'iene',
  CNY: 'yuan',
  CHF: 'franco suíço',
  MXN: 'peso mexicano',
  CLP: 'peso chileno',
};

function tidy(value: string): string {
  return value.replace(/ | /g, ' ');
}

export function formatBrl(cents: number): string {
  return tidy(brlFormatter.format(cents / 100));
}

export function formatForeignPrice(cents: number, currency: string): string {
  try {
    return tidy(new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100));
  } catch {
    return `${currency} ${(cents / 100).toFixed(2).replace('.', ',')}`;
  }
}

export function currencyName(currency: string): string {
  return CURRENCY_NAMES[currency] ?? currency;
}

export function parseBrlInput(value: string): number | null {
  const cleaned = value.replace(/[^\d.,]/g, '');
  if (!/\d/.test(cleaned)) return null;

  const parts = cleaned.split(',');
  if (parts.length > 2) return null;

  const integerDigits = parts[0].replace(/\./g, '');
  const decimalDigits = parts[1] ?? '';
  if (decimalDigits.length > 2 || /\D/.test(decimalDigits)) return null;

  const cents = Number(integerDigits || '0') * 100 + Number(decimalDigits.padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}
