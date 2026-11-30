import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import {
  completeDealerPayment,
  listPackages,
  subscribe,
} from '@/src/api/dealers';
import { formatAed } from '@/src/utils/format';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function DealerPackagesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({ queryKey: ['dealer-packages'], queryFn: listPackages });

  const buy = useMutation({
    mutationFn: async (packageId: string) => {
      const result = await subscribe(packageId);
      const paymentId = result.paymentId || result.payment_id;
      if (paymentId) await completeDealerPayment(String(paymentId));
      return result;
    },
    onSuccess: () => router.push(`/${locale}/dealer/subscription` as `/`),
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('account.packages')}</AppText>
        <AppText muted>{t('dealers.packagesPlaceholder')}</AppText>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          (query.data ?? []).map((pkg) => (
            <View key={pkg.id} style={styles.card}>
              <AppText variant="label">{pkg.name}</AppText>
              <AppText variant="price">{formatAed(pkg.price_aed, locale)}</AppText>
              <AppText variant="caption">{pkg.description || t('dealers.packagesPlaceholder')}</AppText>
              <Button
                label={t('sell.paySecurely')}
                loading={buy.isPending}
                onPress={() => void buy.mutateAsync(pkg.id)}
              />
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
  card: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
