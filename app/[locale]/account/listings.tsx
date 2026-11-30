import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listMyVehicles } from '@/src/api/vehicles';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed, vehicleTitle } from '@/src/utils/format';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function MyListingsScreen() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({
    queryKey: ['my-vehicles'],
    queryFn: () => listMyVehicles({ limit: 50 }),
    enabled: !!user,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('account.listings')}</AppText>
        {!user ? (
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (query.data?.data?.length ?? 0) === 0 ? (
          <EmptyState
            message={t('browse.empty')}
            actionLabel={t('nav.sell')}
            onAction={() => router.push(`/${locale}/sell/details` as `/`)}
          />
        ) : (
          query.data!.data.map((v) => (
            <Pressable
              key={v.id}
              style={styles.row}
              onPress={() =>
                v.slug
                  ? router.push(`/${locale}/cars/${v.slug}` as `/`)
                  : undefined
              }
            >
              <AppText variant="label">
                {vehicleTitle(v, i18n.language === 'ar' ? 'ar' : 'en')}
              </AppText>
              <AppText variant="caption">
                {formatAed(v.price_aed, locale)} · {v.status || 'draft'}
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
