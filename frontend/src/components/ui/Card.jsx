// A white box with a border: the basic container for page sections.
export const Card = ({ title, action, children, className = '', padded = true }) => (
  <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
    {(title || action) && (
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
        {action}
      </header>
    )}
    <div className={padded ? 'p-5' : ''}>{children}</div>
  </section>
);

// One number on a dashboard, e.g. "Total products: 12".
// While loading, pass loading and it shows a grey bar instead of a misleading 0.
export const StatCard = ({ label, value, hint, icon, loading = false, tone = 'brand' }) => {
  const toneClass = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
  }[tone];

  return (
    <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {icon && <span className={`flex h-11 w-11 flex-none items-center justify-center rounded-lg ${toneClass}`}>{icon}</span>}
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {loading ? (
          <span className="mt-2 block h-7 w-20 animate-pulse rounded bg-slate-200" aria-label="Loading" />
        ) : (
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        )}
        {hint && !loading && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  );
};
