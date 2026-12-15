import { CurrencyCode } from '../types/api';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  PHP: '₱',
  USD: '$',
  EUR: '€',
  SGD: 'S$',
  JPY: '¥',
  GBP: '£',
};

export function formatCurrency(amount: number, currency: CurrencyCode = 'PHP'): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  const isNegative = amount < 0;
  const formatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${isNegative ? '-' : ''}${symbol}${formatted}`;
}

export function formatHumanDateTime(
  isoTimestamp: string,
  timezone = 'Asia/Manila'
): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown time';
  }

  try {
    const datePart = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);

    const timePart = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);

    return `${datePart} • ${timePart}`;
  } catch {
    return date.toDateString();
  }
}
