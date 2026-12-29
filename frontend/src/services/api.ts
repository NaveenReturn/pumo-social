export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

const ACCESS_KEY = 'autopost_access_token';
const REFRESH_KEY = 'autopost_refresh_token';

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
}

export async function downloadFile(path: string, filename: string): Promise<void> {
  const token = getAccessToken();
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
}
