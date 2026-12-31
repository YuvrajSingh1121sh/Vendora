// Settings read from frontend/.env (Vite only exposes names that start with VITE_).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// When true, every service answers from the in-browser stand-in data in mockDb.js.
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';
