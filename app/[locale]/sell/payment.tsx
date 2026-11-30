import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { SellProgress } from '@/src/features/sell/SellProgress';
import {
  getSellDraftId,
  hydrateSellDraftId,
} from '@/src/features/sell/draftStore';
import { completeVehiclePayment, previewVehicle, submitVehicle } from '@/src/api/vehicles';
import { getMySubscription } from '@/src/api/dealers';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, radii, spacing } from '@/src/theme/tokens';

function extractPaymentId(submitted: {
  paymentId?: string;
  payment_id?: string;
  payment?: { id?: string };
}): string | null {
  return (
    submitted.paymentId ||
    submitted.payment_id ||
    submitted.payment?.id ||
    null
  );
}

export default function SellPaymentScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const [draftId, setDraftId] = useState<string | null>(getSellDraftId());
  const [ready, setReady] = useState(!!draftId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const id = await hydrateSellDraftId();
      setDraftId(id);
      setReady(true);
    })();
  }, []);

  const preview = useQuery({
    queryKey: ['vehicle-preview', draftId],
    queryFn: () => previewVehicle(draftId!),
    enabled: ready && !!draftId,
    retry: 1,
  });

  const isDealerListing = preview.data?.listing_type === 'dealer';

  const subscription = useQuery({
    queryKey: ['dealer-subscription'],
    queryFn: getMySubscription,
    enabled: isDealerListing,
    retry: 1,
  });

  const pay = useMutation({
    mutationFn: async () => {
      if (!draftId) throw new Error('Missing draft');
      const submitted = await submitVehicle(draftId);
      const paymentId = extractPaymentId(submitted as Parameters<typeof extractPaymentId>[0]);

      // Dealer listings may be covered by subscription — no payment id.
      if (!paymentId) {
        if (isDealerListing) return submitted;
        throw new ApiClientError(
          t('sell.paymentMissing'),
          400,
          null,
          'payment_missing',
        );
      }
      return completeVehiclePayment(String(paymentId));
    },
    onSuccess: () => {
      router.replace(`/${locale}/sell/success` as `/`);
    },
    onError: (err) => {
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  const dealerNeedsPackage =
    isDealerListing &&
    !subscription.isLoading &&
    (subscription.isError || !subscription.data);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <SellProgress active="pay" />
        <AppText variant="title">{t('sell.publishTitle')}</AppText>

        {!ready ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : !draftId ? (
          <View style={styles.gate}>
            <AppText muted>{t('sell.noDraft')}</AppText>
            <Button
              label={t('sell.details')}
              onPress={() => router.push(`/${locale}/sell/details` as `/`)}
            />
          </View>
        ) : preview.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : preview.isError ? (
          <ErrorState error={preview.error} onRetry={() => void preview.refetch()} />
        ) : isDealerListing ? (
          <>
            <AppText muted>{t('sell.dealerPayNote')}</AppText>
            {dealerNeedsPackage ? (
              <View style={styles.gate}>
                <AppText muted>{t('sell.dealerNeedsSubscription')}</AppText>
                <Button
                  label={t('account.packages')}
                  onPress={() => router.push(`/${locale}/dealer/packages` as `/`)}
                />
              </View>
            ) : (
              <>
                <View style={styles.row}>
                  <AppText muted>{t('sell.fee')}</AppText>
                  <AppText variant="label">{t('sell.coveredBySubscription')}</AppText>
                </View>
                <AppText variant="caption">{t('dealers.entitlementPlaceholder')}</AppText>
              </>
            )}
          </>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.row}>
                <AppText muted>{t('sell.fee')}</AppText>
                <AppText variant="label">AED 59.00</AppText>
              </View>
              <View style={styles.row}>
                <AppText muted>{t('sell.duration')}</AppText>
                <AppText variant="label">{t('sell.days30')}</AppText>
              </View>
              <AppText variant="caption">{t('sell.autoExpire')}</AppText>
            </View>
            <AppText variant="caption">{t('sell.mockPaymentNote')}</AppText>
            <AppText variant="caption">{t('sell.renewHint')}</AppText>
          </>
        )}

        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}

        <Button
          label={
            isDealerListing ? t('sell.submitDealer') : t('sell.paySecurely')
          }
          loading={pay.isPending}
          disabled={!draftId || dealerNeedsPackage}
          onPress={() => {
            setError(null);
            void pay.mutateAsync();
          }}
        />
        <Button
          label={t('sell.back')}
          variant="secondary"
          onPress={() => router.push(`/${locale}/sell/preview` as `/`)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  gate: { gap: spacing.sm },
});
