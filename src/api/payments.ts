import { apiRequest } from './client';
import type { PaymentRecord } from '@/src/types/api';

export function listMyPayments() {
  return apiRequest<PaymentRecord[]>('/payments/mine', { auth: true });
}
