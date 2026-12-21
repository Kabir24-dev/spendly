import axios from 'axios';
import { API_URL, REQUEST_TIMEOUT_MS } from './config';
import { clearToken, getToken } from './tokenStorage';

export const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/* ---------- Session expired ---------- */

// AuthContext registers what should happen (go back to Login)
let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

// Shared by requests that fail together, so the logout runs only once
let expiring: Promise<void> | null = null;

async function expireSession(sentHeader: string) {
  const current = await getToken();
  // A late answer for an OLD token must not log out a newer login
  if (!current || sentHeader !== `Bearer ${current}`) return;
  await clearToken();
  onSessionExpired?.();
}

/* ---------- Request: add the token ---------- */

api.interceptors.request.use(async (config) => {
  // Login and register never carry a token
  if (config.url?.startsWith('/auth/')) return config;

  const token = await getToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

/* ---------- Response: handle 401 ---------- */

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const sent = error.config?.headers?.get('Authorization');
      if (typeof sent === 'string') {
        expiring ??= expireSession(sent).finally(() => {
          expiring = null;
        });
        await expiring;
      }
    }
    return Promise.reject(error); // the caller still gets the error
  }
);