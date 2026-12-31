import { createContext } from 'react';

// The "channel" AuthProvider broadcasts on and useAuth() listens to.
export const AuthContext = createContext(null);
