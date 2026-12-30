// Login and registration. These call the lead's real endpoints in backend/src/routes/authRoutes.js:
//   POST /api/auth/login             { email, password }        -> { user, token }
//   POST /api/auth/register/vendor   { name, email, password }  -> { user }  (no token: needs approval)
//   GET  /api/auth/me                (token)                    -> { user }

import { USE_MOCKS } from '../config';
import { apiClient, unwrap } from './api';
import { delay, fail, newId, publicUser, readDb, requireUser, writeDb } from './mockDb';

const mockLogin = async ({ email, password }) => {
  await delay();
  const db = readDb();
  const user = db.users.find((item) => item.email === email.trim().toLowerCase());
  if (!user || user.password !== password) fail(401, 'Invalid email or password');
  if (!user.isActive) fail(403, 'Your account has been deactivated');
  // Same rule as the backend's authService.login
  if (user.role === 'vendor' && user.vendorStatus !== 'approved') {
    fail(
      403,
      user.vendorStatus === 'rejected'
        ? 'Your vendor application has been rejected'
        : 'Your vendor account is awaiting admin approval',
    );
  }
  return { user: publicUser(user), token: `mock.${user.id}` };
};

const mockRegisterVendor = async ({ name, email, password }) => {
  await delay();
  const db = readDb();
  const cleanEmail = email.trim().toLowerCase();
  if (db.users.some((item) => item.email === cleanEmail)) {
    fail(409, 'An account with this email already exists');
  }
  const user = {
    id: newId('u'),
    name: name.trim(),
    email: cleanEmail,
    password,
    role: 'vendor',
    vendorStatus: 'pending',
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);
  return { user: publicUser(user) };
};

const mockMe = async () => {
  await delay(150);
  const user = requireUser(readDb());
  return { user: publicUser(user) };
};

export const login = async (credentials) =>
  USE_MOCKS ? mockLogin(credentials) : unwrap(await apiClient.post('/auth/login', credentials));

export const registerVendor = async (details) =>
  USE_MOCKS ? mockRegisterVendor(details) : unwrap(await apiClient.post('/auth/register/vendor', details));

export const getMe = async () => (USE_MOCKS ? mockMe() : unwrap(await apiClient.get('/auth/me')));
