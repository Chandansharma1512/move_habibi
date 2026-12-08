import React from 'react';
import Head from 'expo-router/head';
import { getSiteUrl, localePath } from '@/src/utils/siteUrl';
import type { Locale } from '@/src/types/api';

const SITE_NAME = 'Move Habibi';

type Props = {
  /** Page title without brand suffix (brand is appended automatically). */
  title: string;
  description: string;
  /** Locale-prefixed path, e.g. `/en/cars` or `/ar/about`. */
  path: string;
  locale: Locale;
  /** Absolute or site-relative image URL for Open Graph. */
  image?: string | null;
  type?: 'website' | 'article';
};

export function SeoHead({
  title,
  description,
  path,
  locale,
  image,
  type = 'website',
}: Props) {
  const siteUrl = getSiteUrl();
  const safeTitle = (title ?? '').trim() || SITE_NAME;
  const fullTitle = safeTitle.includes(SITE_NAME)
    ? safeTitle
    : `${safeTitle} · ${SITE_NAME}`;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const canonical = siteUrl ? `${siteUrl}${cleanPath}` : cleanPath;
  const enHref = siteUrl ? `${siteUrl}${localePath(cleanPath, 'en')}` : localePath(cleanPath, 'en');
  const arHref = siteUrl ? `${siteUrl}${localePath(cleanPath, 'ar')}` : localePath(cleanPath, 'ar');
  const ogImage =
    image && /^https?:\/\//i.test(image)
      ? image
      : image && siteUrl
        ? `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`
        : undefined;

  return (
    <Head>
      <html lang={locale === 'ar' ? 'ar' : 'en'} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {siteUrl ? <link rel="canonical" href={canonical} /> : null}
      <link rel="alternate" hrefLang="en" href={enHref} />
      <link rel="alternate" hrefLang="ar" href={arHref} />
      <link rel="alternate" hrefLang="x-default" href={enHref} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:locale" content={locale === 'ar' ? 'ar_AE' : 'en_AE'} />
      <meta property="og:locale:alternate" content={locale === 'ar' ? 'en_AE' : 'ar_AE'} />
      {siteUrl ? <meta property="og:url" content={canonical} /> : null}
      {ogImage ? <meta property="og:image" content={ogImage} /> : null}
      <meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {ogImage ? <meta name="twitter:image" content={ogImage} /> : null}
    </Head>
  );
}
