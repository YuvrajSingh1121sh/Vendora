// Small helpers that turn raw values into text people can read.

// 1499 -> "₹1,499"
export const formatPrice = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

// "2026-12-30T10:00:00Z" -> "30 Dec 2026"
export const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// 12450 -> "12,450"
export const formatNumber = (value) => new Intl.NumberFormat('en-IN').format(Number(value) || 0);

// "awaiting_payment" -> "Awaiting payment"
export const humanize = (value = '') => {
  const text = String(value).replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};
