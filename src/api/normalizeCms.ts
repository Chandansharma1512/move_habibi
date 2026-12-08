import type { CmsPage, FaqItem } from '@/src/types/api';

type RawCmsPage = CmsPage & {
  title_en?: string | null;
  content_en?: string | null;
  content_ar?: string | null;
  body?: string | null;
};

type RawFaq = FaqItem & {
  question_en?: string | null;
  answer_en?: string | null;
};

/** Live CMS pages use title_en/content_en; app screens read title/body. */
export function normalizeCmsPage(page: RawCmsPage | null | undefined): CmsPage | null {
  if (!page) return null;
  const title = page.title || page.title_en || '';
  const body = page.body || page.content_en || '';
  return {
    ...page,
    slug: page.slug,
    title,
    title_ar: page.title_ar ?? null,
    body,
    body_ar: page.body_ar ?? page.content_ar ?? null,
  };
}

/** Live FAQs use question_en/answer_en. */
export function normalizeFaq(faq: RawFaq): FaqItem {
  return {
    ...faq,
    question: faq.question || faq.question_en || '',
    answer: faq.answer || faq.answer_en || '',
    question_ar: faq.question_ar ?? null,
    answer_ar: faq.answer_ar ?? null,
  };
}

export function normalizeFaqs(faqs: RawFaq[] | null | undefined): FaqItem[] {
  return (faqs ?? []).map(normalizeFaq);
}
