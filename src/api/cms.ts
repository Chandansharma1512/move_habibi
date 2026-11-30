import { apiRequest } from './client';
import type { CmsPage, FaqItem } from '@/src/types/api';

export function getPage(slug: string) {
  return apiRequest<CmsPage>(`/cms/pages/${encodeURIComponent(slug)}`);
}

export function listFaqs() {
  return apiRequest<FaqItem[]>('/cms/faqs');
}

export function submitContact(body: {
  name: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
}) {
  return apiRequest<null>('/cms/contact', { method: 'POST', body });
}
