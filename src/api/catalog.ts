import { apiRequest, toQuery } from './client';
import type { Make, Model } from '@/src/types/api';

export function listMakes() {
  return apiRequest<Make[]>('/catalog/makes');
}

export function listModels(params?: { make_id?: string }) {
  return apiRequest<Model[]>(`/catalog/models${toQuery(params ?? {})}`);
}

export function listModelsForMake(makeId: string) {
  return apiRequest<Model[]>(`/catalog/makes/${makeId}/models`);
}
