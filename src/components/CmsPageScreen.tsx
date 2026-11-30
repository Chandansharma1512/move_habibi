import React from 'react';
import { ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { getPage } from '@/src/api/cms';
import { colors } from '@/src/theme/tokens';

export function CmsPageScreen({
  slug,
  fallbackTitle,
}: {
  slug: string;
  fallbackTitle: string;
}) {
  const { t, i18n } = useTranslation();
  const query = useQuery({
    queryKey: ['cms', slug],
    queryFn: () => getPage(slug),
    retry: 1,
  });

  const isAr = i18n.language === 'ar';
  const title = query.data
    ? isAr
      ? query.data.title_ar || query.data.title
      : query.data.title
    : fallbackTitle;

  return (
    <Screen narrow>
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
          <AppText style={{ lineHeight: 26 }}>
            {isAr ? query.data.body_ar || query.data.body : query.data.body}
          </AppText>
        ) : (
          <AppText muted>{t('cms.stub')}</AppText>
        )}
      </Surface>
    </Screen>
  );
}
