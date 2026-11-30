import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { getPage } from '@/src/api/cms';
import { colors, spacing } from '@/src/theme/tokens';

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

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <>
            <AppText variant="title">{fallbackTitle}</AppText>
            <AppText muted>{t('cms.stub')}</AppText>
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          </>
        ) : query.data ? (
          <>
            <AppText variant="title">
              {isAr ? query.data.title_ar || query.data.title : query.data.title}
            </AppText>
            <AppText>
              {isAr ? query.data.body_ar || query.data.body : query.data.body}
            </AppText>
          </>
        ) : (
          <>
            <AppText variant="title">{fallbackTitle}</AppText>
            <AppText muted>{t('cms.stub')}</AppText>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, gap: spacing.md },
});
