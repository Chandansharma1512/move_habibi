import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listWanted } from '@/src/api/wanted';
import { formatAed } from '@/src/utils/format';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function WantedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useInfiniteQuery({
    queryKey: ['wanted'],
    queryFn: ({ pageParam }) =>
      listWanted({ page: pageParam as number, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta?.hasNextPage ? (last.meta.page ?? 1) + 1 : undefined,
  });

  const posts = query.data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('wanted.title')}</AppText>
        <AppText variant="caption">{t('wanted.rulesNote')}</AppText>
        <Button
          label={t('wanted.new')}
          onPress={() => router.push(`/${locale}/wanted/new` as `/`)}
        />
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : posts.length === 0 ? (
          <EmptyState message={t('wanted.empty')} />
        ) : (
          posts.map((w) => (
            <View key={w.id} style={styles.row}>
              <AppText variant="label">{w.title || w.id}</AppText>
              <AppText variant="caption">
                {[
                  w.emirate,
                  w.year_min || w.year_max
                    ? [w.year_min, w.year_max].filter(Boolean).join('–')
                    : null,
                  w.price_max != null ? formatAed(w.price_max, locale) : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
              {w.notes ? <AppText variant="caption">{w.notes}</AppText> : null}
            </View>
          ))
        )}
        {query.hasNextPage ? (
          <Button
            label={t('browse.loadMore')}
            variant="secondary"
            loading={query.isFetchingNextPage}
            onPress={() => void query.fetchNextPage()}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  row: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    gap: 4,
  },
});
