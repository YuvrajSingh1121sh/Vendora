import axios from 'axios';
import { API_URL } from '../config';
import { clearSession, getToken } from '../utils/storage';

// One shared axios client: every service file sends its requests through this.
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

// Before each request: attach the login token, so the backend knows who is asking.
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// After each response: a 401 means the token is missing or expired, so sign out.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      clearSession();
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

// The backend wraps every answer as { success, message, data }. This returns just `data`.
export const unwrap = (response) => response.data?.data;

// Turns any error into one friendly sentence for the screen.
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.code === 'ECONNABORTED') return 'The server took too long to answer. Please try again.';
  if (error && !error.response) return "We can't reach the server right now. Check your connection and try again.";
  return error.response.data?.message || fallback;
};

// Validation errors come back as [{ field: 'body.email', message }]. This returns { email: message }.
export const getFieldErrors = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return Object.fromEntries(list.map((item) => [String(item.field).split('.').pop(), item.message]));
};
