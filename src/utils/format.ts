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

export function vehicleMakeName(v: Vehicle, locale: Locale): string {
  if (typeof v.make === 'string') return v.make;
  if (locale === 'ar' && v.make?.name_ar) return v.make.name_ar;
  return v.make?.name ?? '';
}

export function vehicleModelName(v: Vehicle, locale: Locale): string {
  if (typeof v.model === 'string') return v.model;
  if (locale === 'ar' && v.model?.name_ar) return v.model.name_ar;
  return v.model?.name ?? '';
}

export function vehicleYearModel(v: Vehicle, locale: Locale): string {
  return [v.year, vehicleMakeName(v, locale), vehicleModelName(v, locale)]
    .filter(Boolean)
    .join(' ');
}

export function vehicleTitle(v: Vehicle, locale: Locale): string {
  if (locale === 'ar' && v.title_ar) return v.title_ar;
  if (v.title) return v.title;
  const parts = [vehicleYearModel(v, locale), v.trim].filter(Boolean);
  return parts.join(' ') || 'Vehicle';
}

export function vehicleRegionalSpecs(v: Vehicle): string | null {
  const raw = v.regional_specs?.trim();
  if (!raw) return null;
  return /specs$/i.test(raw) ? raw : `${raw} specs`;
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
