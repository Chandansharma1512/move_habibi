import { apiRequest } from './client';
import { normalizeCmsPage, normalizeFaqs } from './normalizeCms';
import type { CmsPage, FaqItem } from '@/src/types/api';

export function getPage(slug: string) {
  return apiRequest<CmsPage>(`/cms/pages/${encodeURIComponent(slug)}`).then(
    (page) => normalizeCmsPage(page) as CmsPage,
  );
}

export function listFaqs() {
  return apiRequest<FaqItem[]>('/cms/faqs').then(normalizeFaqs);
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
