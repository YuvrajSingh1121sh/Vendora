import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { homeFor } from '../utils/roles';
import { LoadingState } from '../components/ui/States';

// Guards a group of pages.
//   <ProtectedRoute roles={['admin']}>  -> only admins get in
// Signed out          -> sent to /login (and brought back here after signing in)
// Signed in, wrong role -> sent to /unauthorized
// The backend checks this again on every request, so hiding pages here is for the user's
// benefit: the real protection is authenticate + authorize on the server.
export const ProtectedRoute = ({ roles }) => {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'checking') return <LoadingState label="Checking your session…" fullScreen />;

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;

  // An approved vendor can be rejected later; send them to the status page.
  if (user.role === 'vendor' && user.vendorStatus !== 'approved') {
    return <Navigate to={`/vendor/status?state=${user.vendorStatus}`} replace />;
  }

  // <Outlet /> shows whichever child page matches the address.
  return <Outlet />;
};

// For /login and /vendor/register: someone already signed in goes to their dashboard.
export const GuestRoute = () => {
  const { user, status } = useAuth();
  if (status === 'checking') return <LoadingState label="Checking your session…" fullScreen />;
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
};
