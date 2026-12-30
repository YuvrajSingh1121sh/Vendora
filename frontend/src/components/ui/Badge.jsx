import { humanize } from '../../utils/format';

// A small coloured label. <StatusBadge status="pending" /> picks the colour for you,
// so "pending" looks the same on every page.
const TONES = {
  gray: 'bg-slate-100 text-slate-700',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  indigo: 'bg-brand-50 text-brand-700 ring-brand-600/20',
};

const STATUS_TONE = {
  approved: 'green',
  active: 'green',
  delivered: 'green',
  paid: 'green',
  pending: 'amber',
  processing: 'blue',
  shipped: 'indigo',
  rejected: 'red',
  cancelled: 'red',
  inactive: 'gray',
};

export const Badge = ({ tone = 'gray', children }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ring-slate-500/10 ${TONES[tone]}`}>
    {children}
  </span>
);

export const StatusBadge = ({ status, label }) => (
  <Badge tone={STATUS_TONE[status] || 'gray'}>{label || humanize(status)}</Badge>
);
