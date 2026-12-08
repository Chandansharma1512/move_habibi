import { apiRequest } from './client';
import { normalizeVehicle } from './normalizeVehicle';
import type { FavoriteRow, Vehicle } from '@/src/types/api';

type FavoritesPayload = Vehicle[] | FavoriteRow[];

/** Live API returns favorite rows with nested `vehicle`; normalize to Vehicle[]. */
export function unwrapFavorites(payload: FavoritesPayload | null | undefined): Vehicle[] {
  const rows = payload ?? [];
  const vehicles: Vehicle[] = [];

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    if ('vehicle' in row && row.vehicle) {
      vehicles.push(normalizeVehicle(row.vehicle));
      continue;
    }
    // Bare vehicle shape (or already unwrapped)
    if ('slug' in row || 'make_id' in row || 'price_aed' in row) {
      vehicles.push(normalizeVehicle(row as Vehicle));
    }
  }

  return vehicles;
}

export function listFavorites() {
  return apiRequest<FavoritesPayload>('/favorites', { auth: true }).then(unwrapFavorites);
}

export function addFavorite(vehicleId: string) {
  return apiRequest<null>(`/favorites/${vehicleId}`, {
    method: 'POST',
    auth: true,
  });
}

export function removeFavorite(vehicleId: string) {
  return apiRequest<null>(`/favorites/${vehicleId}`, {
    method: 'DELETE',
    auth: true,
  });
}
