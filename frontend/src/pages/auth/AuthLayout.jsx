import { useEffect } from 'react';
import { Logo } from '../../components/ui';

// The centred card used by the sign-in, registration and status pages.
export const AuthLayout = ({ title, subtitle, children, footer }) => {
  useEffect(() => {
    document.title = `${title} · Vendora`;
  }, [title]);

  return (
  <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-50 to-slate-50 px-4 py-10">
    <div className="mb-8">
      <Logo />
    </div>
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
    {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
  </div>
  );
};
