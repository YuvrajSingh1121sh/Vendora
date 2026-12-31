import { useEffect } from 'react';
import { Button, Logo } from '../components/ui';
import { useAuth } from '../hooks/useAuth';

// TEMPORARY: the customer storefront is a teammate's task. This page only exists so a
// signed-in customer has somewhere to land. Replace it when the storefront is merged.
export const CustomerHomePlaceholder = () => {
  const { user, logout } = useAuth();
  useEffect(() => {
    document.title = 'Vendora';
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <Logo />
      <h1 className="text-2xl font-bold text-slate-900">The Vendora storefront is coming soon</h1>
      <p className="max-w-md text-sm text-slate-600">
        {user ? `You're signed in as ${user.name}.` : 'Vendors and admins can sign in to manage the marketplace.'}
      </p>
      <div className="flex gap-3">
        {user ? (
          <Button variant="secondary" onClick={logout}>Sign out</Button>
        ) : (
          <>
            <Button to="/login">Sign in</Button>
            <Button to="/vendor/register" variant="secondary">Sell on Vendora</Button>
          </>
        )}
      </div>
    </div>
  );
};
