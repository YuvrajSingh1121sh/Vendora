// A coloured message box, e.g. "Product saved" or "Couldn't update the order".
const STYLES = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
};

export const Alert = ({ variant = 'info', title, children, onClose }) => (
  <div
    role={variant === 'error' ? 'alert' : 'status'}
    className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${STYLES[variant]}`}
  >
    <div className="min-w-0 flex-1">
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
    </div>
    {onClose && (
      <button
        type="button"
        onClick={onClose}
        className="-m-1 rounded p-1 opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
        aria-label="Dismiss message"
      >
        ✕
      </button>
    )}
  </div>
);
