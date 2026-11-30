import { apiRequest } from './client';
import type { Vehicle } from '@/src/types/api';

export function listFavorites() {
  return apiRequest<Vehicle[]>('/favorites', { auth: true });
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
