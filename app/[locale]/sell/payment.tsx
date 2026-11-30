import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { SellProgress } from '@/src/features/sell/SellProgress';
import { getSellDraftId } from '@/src/features/sell/draftStore';
import { completeVehiclePayment, submitVehicle } from '@/src/api/vehicles';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, spacing } from '@/src/theme/tokens';

export default function SellPaymentScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const draftId = getSellDraftId();
  const [error, setError] = useState<string | null>(null);

  const pay = useMutation({
    mutationFn: async () => {
      if (!draftId) throw new Error('Missing draft');
      const submitted = await submitVehicle(draftId);
      const paymentId =
        submitted.paymentId ||
        submitted.payment_id ||
        (submitted as { data?: { paymentId?: string } }).data?.paymentId;
      if (!paymentId) {
        // If API returns differently, still attempt to finish the UX path.
        return submitted;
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

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <SellProgress active="pay" />
        <AppText variant="title">Publish listing</AppText>
        <View style={styles.row}>
          <AppText muted>{t('sell.fee')}</AppText>
          <AppText variant="label">AED 59.00</AppText>
        </View>
        <View style={styles.row}>
          <AppText muted>{t('sell.duration')}</AppText>
          <AppText variant="label">{t('sell.days30')}</AppText>
        </View>
        <AppText variant="caption">
          Uses mock complete endpoint until a real gateway is chosen.
        </AppText>
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label={t('sell.paySecurely')}
          loading={pay.isPending}
          disabled={!draftId}
          onPress={() => {
            setError(null);
            void pay.mutateAsync();
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
