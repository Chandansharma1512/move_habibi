import { apiRequest, apiRequestWithMeta, toQuery } from './client';
import type { DealerPackage, DealerProfile } from '@/src/types/api';

export function listDealers(params?: { page?: number; limit?: number; q?: string }) {
  return apiRequestWithMeta<DealerProfile[]>(`/dealers${toQuery(params ?? {})}`);
}

export function getDealerBySlug(slug: string) {
  return apiRequest<DealerProfile>(`/dealers/slug/${encodeURIComponent(slug)}`);
}

export function getMyDealerProfile() {
  return apiRequest<DealerProfile>('/dealers/me/profile', { auth: true });
}

export function createMyDealerProfile(body: Partial<DealerProfile> & { business_name: string }) {
  return apiRequest<DealerProfile>('/dealers/me/profile', {
    method: 'POST',
    body,
    auth: true,
  });
}

export function updateMyDealerProfile(body: Partial<DealerProfile>) {
  return apiRequest<DealerProfile>('/dealers/me/profile', {
    method: 'PATCH',
    body,
    auth: true,
  });
}

export function listPackages() {
  return apiRequest<DealerPackage[]>('/dealers/packages');
}

export function getMySubscription() {
  return apiRequest<unknown>('/dealers/me/subscription', { auth: true });
}

export function subscribe(packageId: string) {
  return apiRequest<{
    paymentId?: string;
    payment_id?: string;
    payment?: { id?: string };
    subscription?: { payment_id?: string; id?: string; status?: string };
  }>('/dealers/me/subscribe', {
    method: 'POST',
    body: { package_id: packageId },
    auth: true,
  });
}

export function completeDealerPayment(paymentId: string) {
  return apiRequest<unknown>(`/dealers/payments/${paymentId}/complete`, {
    method: 'POST',
    auth: true,
  });
}
