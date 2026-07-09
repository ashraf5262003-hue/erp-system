/**
 * Utility to format digits to Western English digits with custom decimal rules.
 * All numbers across the application should be in English.
 */

export function formatDigits(num: string | number): string {
  // Always return as English digits
  return String(num);
}

/**
 * Custom currency and number formatter that forces English digits
 * and removes trailing .00 if there is no decimal part.
 */
export function formatLocalizedNumber(
  value: number,
  options?: Intl.NumberFormatOptions
): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0';
  }
  const hasCents = value % 1 !== 0;
  const defaultOptions: Intl.NumberFormatOptions = {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
    ...options
  };

  return new Intl.NumberFormat('en-US', defaultOptions).format(value);
}

/**
 * Global helper to format currency values with English digits
 */
export function formatCurrencyValue(value: number, currencyCode: string = 'EGP'): string {
  const formattedNumber = formatLocalizedNumber(value);
  const currencyLabels: Record<string, string> = {
    'EGP': 'ج.م',
    'SAR': 'ر.س',
    'USD': '$',
    'EUR': '€'
  };
  const label = currencyLabels[currencyCode] || currencyCode;
  return `${formattedNumber} ${label}`;
}
