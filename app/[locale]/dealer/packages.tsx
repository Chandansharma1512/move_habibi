import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { EmptyState } from '@/src/components/EmptyState';
import {
  completeDealerPayment,
  listPackages,
  subscribe,
} from '@/src/api/dealers';
import { extractPaymentId } from '@/src/api/paymentId';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import { ApiClientError, type Locale } from '@/src/types/api';

export default function DealerPackagesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['dealer-packages'],
    queryFn: listPackages,
    retry: 1,
  });

  const buy = useMutation({
    mutationFn: async (packageId: string) => {
      const result = await subscribe(packageId);
      const paymentId = extractPaymentId(result);
      if (!paymentId) {
        throw new ApiClientError(t('dealers.paymentMissing'), 400, null, 'payment_missing');
      }
      await completeDealerPayment(String(paymentId));
      return result;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['dealer-subscription'] });
      router.push(`/${locale}/dealer/subscription` as `/`);
    },
    onError: (err) => {
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <AppText variant="title">{t('account.packages')}</AppText>
        <AppText muted>{t('dealers.packagesIntro')}</AppText>
        <AppText variant="caption">{t('dealers.entitlementPlaceholder')}</AppText>
        <AppText variant="caption">{t('dealers.mockPaymentNote')}</AppText>

        {!user ? (
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (query.data?.length ?? 0) === 0 ? (
          <EmptyState message={t('dealers.packagesEmpty')} />
        ) : (
          (query.data ?? []).map((pkg) => (
            <View key={pkg.id} style={styles.card}>
              <AppText variant="label">{pkg.name}</AppText>
              <AppText variant="price">{formatAed(pkg.price_aed, locale)}</AppText>
              <AppText variant="caption">
                {pkg.description || t('dealers.entitlementPlaceholder')}
              </AppText>
              <Button
                label={t('dealers.subscribe')}
                loading={buy.isPending}
                onPress={() => {
                  setError(null);
                  void buy.mutateAsync(pkg.id);
                }}
              />
            </View>
          ))
        )}

        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}

        <Button
          label={t('dealers.viewSubscription')}
          variant="ghost"
          onPress={() => router.push(`/${locale}/dealer/subscription` as `/`)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
