import { useContext } from 'react';
import { AuthContext } from '../context/authContextObject';

// Any component calls useAuth() to read the signed-in user or to sign in and out:
//   const { user, login, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
};
