import { getToken, clearToken } from '@/src/utils/tokenStorage';
import { ApiClientError, type ApiEnvelope } from '@/src/types/api';

export const DEFAULT_API_URL =
  'https://poised-hotpink-octopus-82.hostingersite.com/api/v1';

export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  return (fromEnv || DEFAULT_API_URL).replace(/\/$/, '');
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
  formData?: FormData;
  signal?: AbortSignal;
};

function isDatabaseDownMessage(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes('access denied') ||
    m.includes('econnrefused') ||
    m.includes('sequelize') ||
    m.includes('database') ||
    m.includes('mysql')
  );
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, auth = false, headers = {}, formData, signal } =
    options;
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;

  const finalHeaders: Record<string, string> = { ...headers };
  if (!formData) {
    finalHeaders['Content-Type'] = finalHeaders['Content-Type'] ?? 'application/json';
  }

  if (auth) {
    const token = await getToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: formData ? formData : body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Network request failed';
    throw new ApiClientError(
      isDatabaseDownMessage(message)
        ? 'The marketplace is temporarily unavailable. Please try again shortly.'
        : 'Unable to reach Move Habibi. Check your connection and try again.',
      0,
      null,
      'network',
    );
  }

  let payload: ApiEnvelope<T> | null = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }
  }

  if (response.status === 401 && auth) {
    await clearToken();
  }

  if (!response.ok || (payload && payload.success === false)) {
    const message =
      payload && 'message' in payload && payload.message
        ? payload.message
        : `Request failed (${response.status})`;
    const friendly = isDatabaseDownMessage(message)
      ? 'The marketplace is temporarily unavailable. Please try again shortly.'
      : message;
    throw new ApiClientError(
      friendly,
      response.status,
      payload && 'errors' in payload ? payload.errors : null,
      isDatabaseDownMessage(message) ? 'db_down' : undefined,
    );
  }

  if (payload && 'data' in payload) {
    return payload.data as T;
  }

  // Some endpoints may return bare success without data
  return (payload as unknown as T) ?? (null as T);
}

export async function apiRequestWithMeta<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; meta?: import('@/src/types/api').PaginationMeta; message?: string }> {
  const { method = 'GET', body, auth = false, headers = {}, signal } = options;
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };
  if (auth) {
    const token = await getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach Move Habibi. Check your connection and try again.',
      0,
      null,
      'network',
    );
  }

  const json = (await response.json()) as ApiEnvelope<T> & {
    meta?: import('@/src/types/api').PaginationMeta;
  };

  if (!response.ok || json.success === false) {
    const message = json.message || `Request failed (${response.status})`;
    const friendly = isDatabaseDownMessage(message)
      ? 'The marketplace is temporarily unavailable. Please try again shortly.'
      : message;
    throw new ApiClientError(
      friendly,
      response.status,
      'errors' in json ? json.errors : null,
      isDatabaseDownMessage(message) ? 'db_down' : undefined,
    );
  }

  return {
    data: (json as { data: T }).data,
    meta: json.meta,
    message: json.message,
  };
}

export function toQuery(params: Record<string, string | number | undefined | null>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    q.set(key, String(value));
  });
  const s = q.toString();
  return s ? `?${s}` : '';
}
