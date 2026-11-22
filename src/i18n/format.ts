import type { Language } from './types';

const LOCALE: Record<Language, string> = { es: 'es-CO', en: 'en-US' };
const SEPARATOR: Record<Language, string> = { es: '.', en: ',' };

/** Thousands grouping without Intl (fallback). */
export function groupThousands(n: number, sep: string): string {
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.round(Math.abs(n)));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

let intlOk: boolean | null = null;
/** Hermes ships Intl on Android, but verify the es-CO grouping once and fall back if it differs. */
function intlWorks(): boolean {
  if (intlOk !== null) return intlOk;
  try {
    intlOk =
      typeof Intl !== 'undefined' &&
      new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(1234567) === '1.234.567';
  } catch {
    intlOk = false;
  }
  return intlOk;
}

/**
 * Formats Colombian pesos with no decimals: es → "$80.000 COP", en → "$80,000 COP".
 * The currency code is always shown so amounts are never ambiguous.
 */
export function formatCOP(amount: number, lang: Language = 'es'): string {
  const grouped = intlWorks()
    ? new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: 0 }).format(Math.round(amount))
    : groupThousands(amount, SEPARATOR[lang]);
  return `$${grouped} COP`;
}

/** Exposed for the design-system screen to show which path is active on the device. */
export function formatEngine(): 'intl' | 'manual' {
  return intlWorks() ? 'intl' : 'manual';
}
