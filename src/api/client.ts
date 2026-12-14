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

function isLikelyOffline(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'onLine' in navigator &&
    navigator.onLine === false
  );
}

/**
 * fetch() throws for true offline, CORS failures, and some native FormData URI bugs.
 * Avoid always blaming the user's internet — that message was masking CORS/429/upload issues.
 */
function networkFailureMessage(err: unknown): string {
  if (isLikelyOffline()) {
    return 'You appear to be offline. Check your internet connection and try again.';
  }
  if (isDatabaseDownMessage(err instanceof Error ? err.message : '')) {
    return 'The marketplace is temporarily unavailable. Please try again shortly.';
  }
  return 'Could not reach Move Habibi servers. If you are online, the marketplace may be temporarily unavailable or the request was blocked.';
}

/**
 * Shared envelope parsing for fetch() and native FileSystem.uploadAsync results.
 * Throws ApiClientError on non-OK / success:false payloads.
 */
export async function interpretApiResponse<T>(
  status: number,
  text: string,
  options: { auth?: boolean } = {},
): Promise<T> {
  let payload: ApiEnvelope<T> | null = null;
  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }
  }

  if (status === 401 && options.auth) {
    await clearToken();
  }

  if (status < 200 || status >= 300 || (payload && payload.success === false)) {
    const message =
      payload && 'message' in payload && payload.message
        ? payload.message
        : status === 413
          ? 'Photo is too large for the server. Compress it or choose a smaller file.'
          : status === 429
            ? 'Too many requests. Please wait a moment and try again.'
            : `Request failed (${status})`;
    const friendly = isDatabaseDownMessage(message)
      ? 'The marketplace is temporarily unavailable. Please try again shortly.'
      : message;
    throw new ApiClientError(
      friendly,
      status,
      payload && 'errors' in payload ? payload.errors : null,
      isDatabaseDownMessage(message)
        ? 'db_down'
        : status === 413
          ? 'file_too_large'
          : status === 429
            ? 'rate_limited'
            : undefined,
    );
  }

  if (payload && 'data' in payload) {
    return payload.data as T;
  }

  // Some endpoints may return bare success without data
  return (payload as unknown as T) ?? (null as T);
}

export function toNetworkApiError(err: unknown): ApiClientError {
  if (err instanceof ApiClientError) return err;
  return new ApiClientError(networkFailureMessage(err), 0, null, 'network');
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
    throw toNetworkApiError(err);
  }

  const text = await response.text();
  return interpretApiResponse<T>(response.status, text, { auth });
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
  } catch (err) {
    throw new ApiClientError(networkFailureMessage(err), 0, null, 'network');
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
