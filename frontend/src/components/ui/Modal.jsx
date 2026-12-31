import { useEffect, useRef } from 'react';
import { Button } from './Button';

// A pop-up box over the page. Escape or the backdrop closes it.
// We use our own instead of window.confirm(), which looks different in every browser.
export const Modal = ({ open, title, onClose, children, footer }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    panelRef.current?.focus(); // move keyboard focus into the box
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className="relative w-full max-w-md rounded-xl bg-white shadow-xl focus:outline-none"
      >
        <div className="px-5 pt-5">
          <h2 id="modal-title" className="text-lg font-semibold text-slate-900">
            {title}
          </h2>
          <div className="mt-2 text-sm text-slate-600">{children}</div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
          {footer}
        </div>
      </div>
    </div>
  );
};

// "Are you sure?" box for actions like delete or reject.
export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
  children,
}) => (
  <Modal
    open={open}
    title={title}
    onClose={loading ? undefined : onCancel}
    footer={
      <>
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    {message && <p>{message}</p>}
    {children}
  </Modal>
);
