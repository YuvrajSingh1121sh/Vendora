import { useEffect } from 'react';
import { Button, Icon, Logo } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { homeFor } from '../utils/roles';

// A simple full-page message, used for "Page not found" and "No access".
const MessagePage = ({ code, title, text, icon }) => {
  const { user } = useAuth();
  useEffect(() => {
    document.title = `${title} · Vendora`;
  }, [title]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <Logo />
      <span className="mt-10 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <p className="mt-4 text-sm font-semibold text-brand-600">{code}</p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button to={user ? homeFor(user.role) : '/login'}>{user ? 'Go to my dashboard' : 'Sign in'}</Button>
      </div>
    </div>
  );
};

export const NotFoundPage = () => (
  <MessagePage code="404" icon="alert" title="Page not found" text="The page you're looking for doesn't exist or has moved." />
);

export const UnauthorizedPage = () => (
  <MessagePage code="403" icon="shield" title="You don't have access to this page" text="This area is for a different type of account. If you think this is a mistake, sign in with the right account." />
);
