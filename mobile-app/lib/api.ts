// Client for the app's companion API backend.
//
// The base URL comes from `EXPO_PUBLIC_API_URL`, which Expo inlines into the
// bundle at build time. The platform sets it automatically:
//   - web preview + built APK  → the app's public API subdomain
//   - bare local runs          → falls back to http://localhost:5000
//
// This file is only meaningful when the app has a companion backend (a `server/`
// folder exists). Frontend-only apps can ignore it.

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000').replace(/\/+$/, '');

// In-memory bearer token (set after login/register). Kept in memory on purpose —
// no extra storage dependency; it resets on reload, which is fine for previews.
let authToken: string | null = null;
export function setAuthToken(token: string | null): void {
  authToken = token;
}
export function getAuthToken(): string | null {
  return authToken;
}

export interface ApiError extends Error {
  status: number;
  data: unknown;
}

// Statuses that mean "the backend isn't ready yet, try again" rather than a real
// error. The preview proxy returns 503 while the companion backend's port is
// still coming up; 502/504 are transient gateway states.
const TRANSIENT_STATUSES = new Set([502, 503, 504]);
const MAX_ATTEMPTS = 4;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch JSON from the backend. Prepends API_URL, sends/parses JSON, attaches the
 * bearer token when set, and throws an Error (with `.status` and `.data`) on a
 * non-2xx response.
 *
 * On a fresh preview the companion backend can still be booting when the first
 * screen loads, so a connection error or a 503 is expected briefly. Those are
 * retried with a short exponential backoff (the request never reached the app, so
 * a retried POST can't double-submit) before the error is surfaced — this is what
 * keeps the first data screen from flashing a "500 / request failed".
 *
 *   const { items } = await apiFetch<{ items: Item[] }>('/items');
 *   await apiFetch('/items', { method: 'POST', body: JSON.stringify({ title }) });
 */
export async function apiFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...((init.headers as Record<string, string>) ?? {}),
  };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let lastErr: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { ...init, headers });
    } catch (err) {
      // Network/connection error — the backend is likely still booting. Retry.
      lastErr = err;
      if (attempt < MAX_ATTEMPTS) {
        await delay(500 * 2 ** (attempt - 1));
        continue;
      }
      throw err;
    }

    const text = await res.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text; // tolerate a non-JSON body (e.g. an HTML gateway page)
      }
    }

    if (!res.ok) {
      if (TRANSIENT_STATUSES.has(res.status) && attempt < MAX_ATTEMPTS) {
        await delay(500 * 2 ** (attempt - 1));
        continue;
      }
      const msg =
        data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
          ? (data as { error: string }).error
          : `Request failed (${res.status})`;
      const err = new Error(msg) as ApiError;
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data as T;
  }
  throw lastErr instanceof Error ? lastErr : new Error('Network request failed');
}
