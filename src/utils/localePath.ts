import type { Locale } from '@/src/types/api';

/**
 * Swap the /en|/ar segment even when a host prefix such as /move_habibi is present.
 * Expo Router pathnames usually omit the base, but GitHub Pages window paths include it.
 */
export function swapLocaleInPath(pathname: string, next: Locale): string {
  const raw = pathname || '/';
  const qIndex = raw.indexOf('?');
  const path = qIndex >= 0 ? raw.slice(0, qIndex) : raw;
  const search = qIndex >= 0 ? raw.slice(qIndex) : '';
  const parts = path.split('/');
  const idx = parts.findIndex((part) => part === 'en' || part === 'ar');
  if (idx >= 0) {
    parts[idx] = next;
    const nextPath = parts.join('/') || `/${next}`;
    return `${nextPath.startsWith('/') ? nextPath : `/${nextPath}`}${search}`;
  }
  const prefix = path.endsWith('/') ? path.slice(0, -1) : path;
  if (!prefix || prefix === '/') return `/${next}${search}`;
  return `${prefix}/${next}${search}`;
}
