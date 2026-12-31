import { useId } from 'react';

// Form fields with a label, an optional hint, and an error message underneath.
// useId() gives each field a unique id, so clicking the label focuses the field
// and screen readers read the error with it.

const fieldClasses = (error) =>
  [
    'block w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400',
    'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
    'disabled:bg-slate-100 disabled:text-slate-500',
    error ? 'border-red-400' : 'border-slate-300',
  ].join(' ');

const Field = ({ id, label, hint, error, required, children }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
    )}
    {children}
    {hint && !error && (
      <p id={`${id}-hint`} className="text-xs text-slate-500">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} className="text-xs font-medium text-red-600">
        {error}
      </p>
    )}
  </div>
);

const describedBy = (id, hint, error) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export const Input = ({ label, hint, error, required, className = '', ...rest }) => {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className={`${fieldClasses(error)} h-11 ${className}`}
        {...rest}
      />
    </Field>
  );
};

export const Textarea = ({ label, hint, error, required, rows = 4, ...rest }) => {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className={`${fieldClasses(error)} py-2.5`}
        {...rest}
      />
    </Field>
  );
};

// options: [{ value: 'c-1', label: 'Fashion' }]
export const Select = ({ label, hint, error, required, options = [], placeholder, ...rest }) => {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className={`${fieldClasses(error)} h-11`}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
};
