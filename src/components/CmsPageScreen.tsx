import React from 'react';
import { ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { SeoHead } from '@/src/components/SeoHead';
import { getPage } from '@/src/api/cms';
import { colors } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export function CmsPageScreen({
  slug,
  fallbackTitle,
  pathSegment,
}: {
  slug: string;
  fallbackTitle: string;
  /** Locale-relative route segment for canonical / hreflang, e.g. `about`. */
  pathSegment: string;
}) {
  const { t, i18n } = useTranslation();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const query = useQuery({
    queryKey: ['cms', slug],
    queryFn: () => getPage(slug),
    retry: 1,
  });

  const isAr = locale === 'ar' || i18n.language === 'ar';
  const title =
    (query.data
      ? isAr
        ? query.data.title_ar || query.data.title || query.data.title_en
        : query.data.title || query.data.title_en
      : null) ||
    fallbackTitle ||
    t('brand');

  const bodyText = query.data
    ? isAr
      ? query.data.body_ar ||
        query.data.content_ar ||
        query.data.body ||
        query.data.content_en ||
        ''
      : query.data.body || query.data.content_en || ''
    : '';
  const description =
    bodyText?.replace(/\s+/g, ' ').trim().slice(0, 160) || t('supportLine');

  return (
    <Screen narrow>
      <SeoHead
        title={title}
        description={description}
        path={`/${locale}/${pathSegment}`}
        locale={locale}
      />
      <PageHeader title={title} eyebrow={t('brand')} />
      <Surface elevated>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <>
            <AppText muted>{t('cms.stub')}</AppText>
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          </>
        ) : query.data ? (
          <AppText style={{ lineHeight: 26 }}>{bodyText}</AppText>
        ) : (
          <AppText muted>{t('cms.stub')}</AppText>
        )}
      </Surface>
    </Screen>
  );
}
