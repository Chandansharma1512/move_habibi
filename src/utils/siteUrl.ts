import { Platform } from 'react-native';

/**
 * Absolute site origin for canonical / hreflang / Open Graph URLs.
 * Prefer EXPO_PUBLIC_SITE_URL in production; fall back to the browser origin on web.
 */
export function getSiteUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/$/, '');
  }
  return '';
}

/** Swap /en|/ar prefix while preserving the rest of the path. */
export function localePath(path: string, locale: 'en' | 'ar'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const withoutBase = normalized.replace(/^\/move_habibi(?=\/|$)/, '') || '/';
  if (/^\/(en|ar)(\/|$)/.test(withoutBase)) {
    return withoutBase.replace(/^\/(en|ar)/, `/${locale}`);
  }
  return `/${locale}${withoutBase === '/' ? '' : withoutBase}`;
}
