import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listDealers } from '@/src/api/dealers';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function DealersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const query = useQuery({
    queryKey: ['dealers'],
    queryFn: () => listDealers({ limit: 24 }),
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('dealers.title')}</AppText>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (query.data?.data?.length ?? 0) === 0 ? (
          <EmptyState message={t('dealers.empty')} />
        ) : (
          query.data!.data.map((d) => (
            <Pressable
              key={d.id}
              style={styles.row}
              onPress={() =>
                router.push(`/${locale}/dealers/${d.slug || d.id}` as `/`)
              }
            >
              <AppText variant="label">{d.business_name}</AppText>
              <AppText variant="caption">
                {[d.emirate, d.city, d.verified ? 'verified' : null]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.sm },
  row: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    gap: 4,
  },
});
