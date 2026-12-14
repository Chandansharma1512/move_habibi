import { apiRequest, apiRequestWithMeta, toQuery } from './client';
import { normalizeVehicle, normalizeVehicles } from './normalizeVehicle';
import type { Vehicle, VehicleDraft, VehicleFilters } from '@/src/types/api';

export function listVehicles(filters: VehicleFilters = {}) {
  return apiRequestWithMeta<Vehicle[]>(
    `/vehicles${toQuery(filters as Record<string, string | number | undefined>)}`,
  ).then((result) => ({
    ...result,
    data: normalizeVehicles(result.data),
  }));
}

export function getVehicleBySlug(slug: string) {
  return apiRequest<Vehicle>(`/vehicles/slug/${encodeURIComponent(slug)}`).then(normalizeVehicle);
}

export function getVehicleById(id: string) {
  return apiRequest<Vehicle>(`/vehicles/${id}`, { auth: true }).then(normalizeVehicle);
}

export function createDraft(body: VehicleDraft) {
  return apiRequest<Vehicle>('/vehicles', { method: 'POST', body, auth: true }).then(
    normalizeVehicle,
  );
}

export function updateDraft(id: string, body: Partial<VehicleDraft>) {
  return apiRequest<Vehicle>(`/vehicles/${id}`, {
    method: 'PATCH',
    body,
    auth: true,
  }).then(normalizeVehicle);
}

export function previewVehicle(id: string) {
  return apiRequest<Vehicle>(`/vehicles/${id}/preview`, { auth: true }).then(normalizeVehicle);
}

/** Low-level FormData upload (web / tests). Prefer `uploadVehiclePhotos` for sell flow. */
export function uploadPhotos(id: string, formData: FormData) {
  return apiRequest<Vehicle>(`/vehicles/${id}/photos`, {
    method: 'POST',
    formData,
    auth: true,
  }).then(normalizeVehicle);
}

export function deletePhoto(id: string, imageId: string) {
  return apiRequest<null>(`/vehicles/${id}/photos/${imageId}`, {
    method: 'DELETE',
    auth: true,
  });
}

export function submitVehicle(id: string) {
  return apiRequest<{
    paymentId?: string;
    payment_id?: string;
    payment?: { id?: string };
    vehicle?: Vehicle;
  }>(`/vehicles/${id}/submit`, { method: 'POST', auth: true }).then((data) => ({
    ...data,
    vehicle: data.vehicle ? normalizeVehicle(data.vehicle) : data.vehicle,
  }));
}

/** Staging mock payment complete — replace with real gateway later. */
export function completeVehiclePayment(paymentId: string) {
  return apiRequest<unknown>(`/vehicles/payments/${paymentId}/complete`, {
    method: 'POST',
    auth: true,
  });
}

export function renewVehicle(id: string) {
  return apiRequest<{
    paymentId?: string;
    payment_id?: string;
    payment?: { id?: string };
    vehicle?: Vehicle;
  }>(`/vehicles/${id}/renew`, {
    method: 'POST',
    auth: true,
  }).then((data) => ({
    ...data,
    vehicle: data.vehicle ? normalizeVehicle(data.vehicle) : data.vehicle,
  }));
}

export function listMyVehicles(params?: { status?: string; page?: number; limit?: number }) {
  return apiRequestWithMeta<Vehicle[]>(
    `/vehicles/mine/list${toQuery(params ?? {})}`,
    { auth: true },
  ).then((result) => ({
    ...result,
    data: normalizeVehicles(result.data),
  }));
}
