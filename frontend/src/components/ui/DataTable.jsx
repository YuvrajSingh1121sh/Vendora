// A table that turns into stacked cards on phones, so nothing scrolls sideways.
//
// columns: [{ key: 'name', header: 'Product', render: (row) => <b>{row.name}</b>, className }]
//   - render is optional; without it the cell shows row[key]
//   - mobileHidden: true hides that column on phones (e.g. a long description)
// rows:    the list of items
// rowKey:  which field is unique (default 'id')
export const DataTable = ({ columns, rows, rowKey = 'id', caption }) => {
  const cell = (column, row) => (column.render ? column.render(row) : row[column.key]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Desktop and tablet: a normal table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 ${column.className || ''}`}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row[rowKey]} className="hover:bg-slate-50/60">
                {columns.map((column) => (
                  <td key={column.key} className={`px-4 py-3 align-middle text-slate-700 ${column.className || ''}`}>
                    {cell(column, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phones: one card per row, label on the left, value on the right */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {rows.map((row) => (
          <li key={row[rowKey]} className="flex flex-col gap-2 p-4">
            {columns
              .filter((column) => !column.mobileHidden)
              .map((column) => (
                <div key={column.key} className="flex items-start justify-between gap-4 text-sm">
                  {column.header && <span className="flex-none text-slate-500">{column.header}</span>}
                  <span className={`min-w-0 text-slate-800 ${column.header ? 'text-right' : 'w-full'}`}>{cell(column, row)}</span>
                </div>
              ))}
          </li>
        ))}
      </ul>
    </div>
  );
};
