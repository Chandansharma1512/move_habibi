import { getApiBaseUrl } from './client';
import type { Vehicle, VehiclePhoto } from '@/src/types/api';

/** Host origin for `/uploads/...` paths (API base ends in `/api/v1`). */
export function getApiOrigin(): string {
  return getApiBaseUrl().replace(/\/api\/v\d+\/?$/i, '').replace(/\/$/, '');
}

/** Turn root-relative upload paths into absolute URLs the client can load. */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const origin = getApiOrigin();
  if (!origin) return trimmed;
  return `${origin}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

type ApiPhoto = VehiclePhoto & {
  is_primary?: boolean;
  thumbnail_url?: string | null;
};

type RawVehicle = Vehicle & {
  images?: ApiPhoto[] | null;
  primary_image_url?: string | null;
};

function normalizePhoto(photo: ApiPhoto): VehiclePhoto {
  return {
    id: photo.id,
    url: resolveMediaUrl(photo.url) ?? photo.url,
    sort_order: photo.sort_order,
    is_primary: photo.is_primary,
    thumbnail_url: resolveMediaUrl(photo.thumbnail_url ?? null) ?? photo.thumbnail_url ?? null,
  };
}

/**
 * Live API returns `images[]` (and often no `primary_photo_url`).
 * Client screens read `photos` / `primary_photo_url` — normalize once at the API boundary.
 */
export function normalizeVehicle<T extends RawVehicle | null | undefined>(vehicle: T): T {
  if (!vehicle) return vehicle;

  const rawPhotos = (vehicle.photos?.length ? vehicle.photos : vehicle.images) ?? [];
  const photos = [...rawPhotos]
    .map(normalizePhoto)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const primaryFromFlag = photos.find((p) => p.is_primary)?.url;
  const primary_photo_url =
    resolveMediaUrl(vehicle.primary_photo_url) ??
    resolveMediaUrl(vehicle.primary_image_url) ??
    primaryFromFlag ??
    photos[0]?.url ??
    null;

  const { images: _images, primary_image_url: _primaryImage, ...rest } = vehicle;
  const specs =
    rest.specifications && typeof rest.specifications === 'object'
      ? rest.specifications
      : null;
  const specValue = (key: string) => {
    const value = specs?.[key];
    return typeof value === 'string' && value.trim() ? value : null;
  };

  return {
    ...rest,
    photos,
    primary_photo_url,
    regional_specs: rest.regional_specs ?? specValue('regional_specs') ?? specValue('specs'),
    steering: rest.steering ?? specValue('steering'),
    vehicle_type: rest.vehicle_type ?? specValue('vehicle_type') ?? specValue('type'),
  } as T;
}

export function normalizeVehicles(vehicles: Vehicle[] | null | undefined): Vehicle[] {
  return (vehicles ?? []).map((v) => normalizeVehicle(v));
}
