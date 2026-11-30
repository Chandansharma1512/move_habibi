import { apiRequest } from './client';

export type ReportReason =
  | 'spam'
  | 'fraud'
  | 'incorrect_info'
  | 'sold'
  | 'offensive'
  | 'other';

export type CreateReportBody = {
  vehicle_id: string;
  reason: ReportReason;
  details?: string;
};

/** Public report listing — auth required per API. */
export function createReport(body: CreateReportBody) {
  return apiRequest<{ id?: string }>('/reports', {
    method: 'POST',
    body,
    auth: true,
  });
}
