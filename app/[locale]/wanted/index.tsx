import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listWanted } from '@/src/api/wanted';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function WantedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const query = useQuery({
    queryKey: ['wanted'],
    queryFn: () => listWanted({ limit: 20 }),
  });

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
        ) : (query.data?.data?.length ?? 0) === 0 ? (
          <EmptyState message={t('wanted.empty')} />
        ) : (
          query.data!.data.map((w) => (
            <View key={w.id} style={styles.row}>
              <AppText variant="label">{w.title || w.id}</AppText>
              <AppText variant="caption">
                {[w.emirate, w.price_max ? `AED ${w.price_max}` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  row: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    gap: 4,
  },
});
