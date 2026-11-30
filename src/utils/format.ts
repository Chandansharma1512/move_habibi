import type { Locale, Vehicle } from '@/src/types/api';

export function formatAed(amount: number | null | undefined, locale: Locale = 'en'): string {
  if (amount == null || Number.isNaN(amount)) return '—';
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'en-AE' : 'en-AE', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `AED ${formatted}`;
}

export function formatKm(km: number | null | undefined): string {
  if (km == null) return '—';
  return `${new Intl.NumberFormat('en-AE').format(km)} km`;
}

export function vehicleTitle(v: Vehicle, locale: Locale): string {
  if (locale === 'ar' && v.title_ar) return v.title_ar;
  if (v.title) return v.title;
  const make =
    typeof v.make === 'string' ? v.make : v.make?.name ?? '';
  const model =
    typeof v.model === 'string' ? v.model : v.model?.name ?? '';
  const parts = [v.year, make, model, v.trim].filter(Boolean);
  return parts.join(' ') || 'Vehicle';
}

export function vehiclePhoto(v: Vehicle): string | null {
  if (v.primary_photo_url) return v.primary_photo_url;
  if (v.photos?.[0]?.url) return v.photos[0].url;
  return null;
}
