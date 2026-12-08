import { apiRequest, apiRequestWithMeta, toQuery } from './client';
import { normalizeVehicle, normalizeVehicles } from './normalizeVehicle';
import type {
  AdminContactMessage,
  AdminDashboard,
  AdminReport,
  PaymentRecord,
  User,
  Vehicle,
} from '@/src/types/api';

export function getAdminDashboard() {
  return apiRequest<AdminDashboard>('/admin/dashboard', { auth: true });
}

export function listAdminUsers(params?: {
  role?: string;
  q?: string;
  page?: number;
  limit?: number;
}) {
  return apiRequestWithMeta<User[]>(`/admin/users${toQuery(params ?? {})}`, {
    auth: true,
  });
}

export function setUserActive(id: string, is_active: boolean) {
  return apiRequest<User>(`/admin/users/${id}/active`, {
    method: 'PATCH',
    body: { is_active },
    auth: true,
  });
}

export function listAdminListings(params?: {
  status?: string;
  listing_type?: string;
  page?: number;
  limit?: number;
}) {
  return apiRequestWithMeta<Vehicle[]>(`/admin/listings${toQuery(params ?? {})}`, {
    auth: true,
  }).then((result) => ({
    ...result,
    data: normalizeVehicles(result.data),
  }));
}

export function approveListing(id: string) {
  return apiRequest<Vehicle>(`/admin/listings/${id}/approve`, {
    method: 'POST',
    auth: true,
  }).then(normalizeVehicle);
}

export function rejectListing(id: string, reason?: string) {
  return apiRequest<Vehicle>(`/admin/listings/${id}/reject`, {
    method: 'POST',
    body: reason ? { reason } : {},
    auth: true,
  }).then(normalizeVehicle);
}

export function expireDueListings() {
  return apiRequest<{ expired?: number } | null>('/admin/listings/expire-due', {
    method: 'POST',
    auth: true,
  });
}

export function patchAdminDealer(
  id: string,
  body: { is_verified?: boolean; is_featured?: boolean },
) {
  return apiRequest<unknown>(`/admin/dealers/${id}`, {
    method: 'PATCH',
    body,
    auth: true,
  });
}

export function listAdminPayments(params?: { page?: number; limit?: number }) {
  return apiRequestWithMeta<PaymentRecord[]>(
    `/admin/payments${toQuery(params ?? {})}`,
    { auth: true },
  );
}

export function listAdminReports(params?: { page?: number; limit?: number }) {
  return apiRequestWithMeta<AdminReport[]>(`/admin/reports${toQuery(params ?? {})}`, {
    auth: true,
  });
}

export function updateAdminReport(
  id: string,
  body: { status?: AdminReport['status']; admin_notes?: string },
) {
  return apiRequest<AdminReport>(`/admin/reports/${id}`, {
    method: 'PATCH',
    body,
    auth: true,
  });
}

export function listAdminContactMessages(params?: { page?: number; limit?: number }) {
  return apiRequestWithMeta<AdminContactMessage[]>(
    `/admin/contact-messages${toQuery(params ?? {})}`,
    { auth: true },
  );
}
