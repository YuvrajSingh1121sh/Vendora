import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Icon, Logo } from '../ui';
import { NAVIGATION } from './navigation';

// The frame around every vendor and admin page: sidebar on the left, top bar, page in the middle.
// On phones the sidebar hides behind a menu button and slides in over the page.
export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = NAVIGATION[user?.role] || [];
  const roleLabel = user?.role === 'admin' ? 'Admin' : 'Vendor';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-brand-900 text-white">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo light to={links[0]?.to || '/'} />
        <button
          type="button"
          className="rounded-md p-2 text-brand-100 hover:bg-white/10 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <Icon name="x" />
        </button>
      </div>

      <p className="px-5 pt-4 text-xs font-semibold uppercase tracking-wider text-brand-200">{roleLabel} panel</p>
      <nav className="mt-2 flex-1 space-y-1 px-3" aria-label={`${roleLabel} navigation`}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setMenuOpen(false)} // close the phone menu after choosing a page
            // NavLink tells us if its page is open (isActive), so we can highlight it.
            // "Products" also stays highlighted on /vendor/products/new and /edit.
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-white text-brand-900' : 'text-brand-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon name={link.icon} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-semibold">{user?.name}</p>
        <p className="truncate text-xs text-brand-200">{user?.email}</p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-medium hover:bg-white/10"
        >
          <Icon name="logout" className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar: always visible from 1024px up */}
      <aside className="hidden w-64 flex-none lg:fixed lg:inset-y-0 lg:block">{sidebar}</aside>

      {/* Phone/tablet sidebar: slides in when the menu button is pressed */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside className="relative h-full w-72 max-w-[85%] shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0 flex-1 lg:pl-64">
        {/* Top bar on phones: menu button + logo */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-md p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Icon name="menu" />
          </button>
          <Logo to={links[0]?.to || '/'} />
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* The current page appears here */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};
