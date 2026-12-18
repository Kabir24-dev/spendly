export type CurrencyCode = 'INR' | 'USD' | 'EUR';

// The symbol and the number style for each currency
export const currencyInfo: Record<CurrencyCode, { symbol: string; locale: string; label: string }> = {
  INR: { symbol: '₹', locale: 'en-IN', label: 'Indian Rupee' },
  USD: { symbol: '$', locale: 'en-US', label: 'US Dollar' },
  EUR: { symbol: '€', locale: 'de-DE', label: 'Euro' },
};

// 1250.5  ->  "₹1,250.5"
export function formatMoney(amount: number, currency: CurrencyCode = 'INR') {
  const { symbol, locale } = currencyInfo[currency];
  const number = amount.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${symbol}${number}`;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// "Today", "Yesterday", or "12 Dec"
export function formatDay(iso: string, now: Date = new Date()) {
  const date = new Date(iso);
  const diff = Math.round(
    (startOfDay(now).getTime() - startOfDay(date).getTime()) / 86_400_000
  );
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// Is this date in the same month as "now"?
export function isSameMonth(iso: string, now: Date = new Date()) {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

// "December 2026"
export function monthName(now: Date = new Date()) {
  return now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function getGreeting(now: Date = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}