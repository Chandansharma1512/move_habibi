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

export function vehiclePhotoUrls(v: Vehicle): string[] {
  const urls: string[] = [];
  const push = (url?: string | null) => {
    if (url && !urls.includes(url)) urls.push(url);
  };
  push(v.primary_photo_url);
  for (const photo of v.photos ?? []) push(photo.url);
  return urls;
}

export function vehiclePhoto(v: Vehicle): string | null {
  return vehiclePhotoUrls(v)[0] ?? null;
}
