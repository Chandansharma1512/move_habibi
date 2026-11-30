import { apiRequest, apiRequestWithMeta, toQuery } from './client';
import type { WantedPost } from '@/src/types/api';

export function listWanted(params?: { page?: number; limit?: number }) {
  return apiRequestWithMeta<WantedPost[]>(`/wanted${toQuery(params ?? {})}`);
}

export function createWanted(body: Partial<WantedPost>) {
  return apiRequest<WantedPost>('/wanted', { method: 'POST', body, auth: true });
}

export function listMyWanted() {
  return apiRequest<WantedPost[]>('/wanted/mine', { auth: true });
}

export function updateWanted(id: string, body: Partial<WantedPost>) {
  return apiRequest<WantedPost>(`/wanted/${id}`, {
    method: 'PATCH',
    body,
    auth: true,
  });
}

export function deleteWanted(id: string) {
  return apiRequest<null>(`/wanted/${id}`, { method: 'DELETE', auth: true });
}
