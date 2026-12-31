import { Button } from './Button';
import { getErrorMessage } from '../../services/api';

// The three "waiting / went wrong / nothing here" screens every page uses (task 14).

export const Spinner = ({ className = 'h-6 w-6' }) => (
  <span className={`inline-block animate-spin rounded-full border-[3px] border-brand-600 border-r-transparent ${className}`} aria-hidden="true" />
);

// Shown while data loads. role="status" makes screen readers announce it.
export const LoadingState = ({ label = 'Loading…', fullScreen = false }) => (
  <div role="status" className={`flex flex-col items-center justify-center gap-3 text-sm text-slate-500 ${fullScreen ? 'min-h-screen' : 'py-16'}`}>
    <Spinner />
    <span>{label}</span>
  </div>
);

// Shown when loading fails, with a Try again button that re-runs the request.
export const ErrorState = ({ error, title = "We couldn't load this", onRetry }) => (
  <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-600" aria-hidden="true">!</span>
    <h3 className="text-base font-semibold text-red-900">{title}</h3>
    <p className="max-w-md text-sm text-red-800">{getErrorMessage(error)}</p>
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

// Shown when there is simply nothing to list yet, ideally with the next step as `action`.
export const EmptyState = ({ title, message, action, icon }) => (
  <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
    {icon && <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">{icon}</span>}
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {message && <p className="max-w-md text-sm text-slate-500">{message}</p>}
    {action}
  </div>
);
