import { useEffect } from 'react';

// The title row at the top of each page, with an optional button on the right.
// It also sets the browser tab's title, e.g. "Products · Vendora".
export const PageHeader = ({ title, description, action }) => {
  useEffect(() => {
    document.title = `${title} · Vendora`;
  }, [title]);

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
};
