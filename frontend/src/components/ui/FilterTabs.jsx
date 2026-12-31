// A row of pill buttons for filtering a list, e.g. All (8) · Pending (2) · Approved (5).
// tabs: [{ value: 'pending', label: 'Pending', count: 2 }]
export const FilterTabs = ({ tabs, value, onChange, label = 'Filter' }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {tabs.map((tab) => {
      const active = tab.value === value;
      return (
        <button
          key={tab.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(tab.value)}
          className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
            active ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:bg-slate-50'
          }`}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span className={`rounded-full px-1.5 text-xs ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>{tab.count}</span>
          )}
        </button>
      );
    })}
  </div>
);
