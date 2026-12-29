<<<<<<< HEAD
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
=======
import { handleDemoFallback } from './demoData';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api/v1';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

const ACCESS_KEY = 'autopost_access_token';
const REFRESH_KEY = 'autopost_refresh_token';

<<<<<<< HEAD
=======
export let isUsingDemoFallback = false;

>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function setAuthTokens(accessToken: string | null, refreshToken?: string | null) {
  if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
  else localStorage.removeItem(ACCESS_KEY);

  if (refreshToken !== undefined) {
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
    else localStorage.removeItem(REFRESH_KEY);
  }
}

<<<<<<< HEAD
export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    unreadCount?: number;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    queues?: Array<{
      name: string;
      counts: { waiting: number; delayed: number; active: number; failed: number };
    }>;
    [key: string]: unknown;
  };
}

export async function apiRequest<T = unknown>(
=======
export interface ApiEnvelope<T = any> {
  success: boolean;
  message: string;
  data: T;
  meta?: any;
}

export async function apiRequest<T = any>(
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<ApiEnvelope<T>> {
  const token = getAccessToken();
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(!isFormData && options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

<<<<<<< HEAD
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    throw new Error(
      message.includes('Failed to fetch')
        ? `Cannot reach backend API at ${API_BASE}. Make sure the backend server is running.`
        : message || 'Network error while contacting backend API.',
      { cause: err }
    );
  }

  if (res.status === 401 && retryOn401 && getRefreshToken() && !path.startsWith('/auth/')) {
    const refRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: getRefreshToken() }),
    });
    if (refRes.ok) {
      const refJson = await refRes.json();
      setAuthTokens(refJson.data.accessToken, refJson.data.refreshToken);
      return apiRequest<T>(path, options, false);
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = Array.isArray(json.details)
      ? json.details
          .map((d: { path?: string; message?: string }) => d.message || `${d.path}: ${d.message}`)
          .join(' • ')
      : '';
    throw new Error(details ? `${json.message}: ${details}` : json.message || `Request failed (${res.status})`);
  }

  return json as ApiEnvelope<T>;
=======
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.status === 401 && retryOn401 && getRefreshToken() && !path.startsWith('/auth/')) {
      const refRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: getRefreshToken() }),
      });
      if (refRes.ok) {
        const refJson = await refRes.json();
        setAuthTokens(refJson.data.accessToken, refJson.data.refreshToken);
        return apiRequest<T>(path, options, false);
      }
    }

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const details = Array.isArray(json.details)
        ? json.details.map((d: any) => d.message || `${d.path}: ${d.message}`).join(' • ')
        : '';
      throw new Error(details ? `${json.message}: ${details}` : json.message || `Request failed (${res.status})`);
    }

    isUsingDemoFallback = false;
    return json as ApiEnvelope<T>;
  } catch (err: any) {
    // Network / timeout / CORS failure -> transparently serve interactive demo dummy data
    if (
      err?.name === 'AbortError' ||
      err instanceof TypeError ||
      String(err?.message || '').includes('Failed to fetch')
    ) {
      isUsingDemoFallback = true;
      return handleDemoFallback<T>(path, options);
    }
    throw err;
  }
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
}

export async function downloadFile(path: string, filename: string): Promise<void> {
  const token = getAccessToken();
<<<<<<< HEAD
  const res = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Failed to download report (HTTP ${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
=======
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch {
    // Fallback CSV export when running standalone demo mode
    const csv = 'Platform,Posts Published,Reach,Impressions,Engagement\nFACEBOOK,2,4250,6180,412\nINSTAGRAM,3,8920,12440,1459\nLINKEDIN,1,1940,3120,403\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.pdf') ? filename.replace('.pdf', '.csv') : filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
}
