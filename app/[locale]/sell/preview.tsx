import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { SellProgress } from '@/src/features/sell/SellProgress';
import { getSellDraftId } from '@/src/features/sell/draftStore';
import { previewVehicle } from '@/src/api/vehicles';
import { formatAed, vehicleTitle } from '@/src/utils/format';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function SellPreviewScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const draftId = getSellDraftId();

  const query = useQuery({
    queryKey: ['vehicle-preview', draftId],
    queryFn: () => previewVehicle(draftId!),
    enabled: !!draftId,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <SellProgress active="preview" />
        <View style={styles.banner}>
          <AppText style={{ color: colors.paper }}>{t('sell.previewBanner')}</AppText>
        </View>

        {!draftId ? (
          <AppText muted>No draft — start from details.</AppText>
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : query.data ? (
          <View style={{ gap: spacing.sm }}>
            <AppText variant="title">
              {vehicleTitle(query.data, i18n.language === 'ar' ? 'ar' : 'en')}
            </AppText>
            <AppText variant="price">
              {formatAed(query.data.price_aed, locale)}
            </AppText>
            <AppText variant="caption">
              {query.data.emirate} · {query.data.mileage_km} km
            </AppText>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Button
            label={t('sell.editDetails')}
            variant="secondary"
            onPress={() => router.push(`/${locale}/sell/details` as `/`)}
          />
          <Button
            label={t('sell.editPhotos')}
            variant="secondary"
            onPress={() => router.push(`/${locale}/sell/photos` as `/`)}
          />
          <Button
            label={t('sell.continuePayment')}
            disabled={!draftId}
            onPress={() => router.push(`/${locale}/sell/payment` as `/`)}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  banner: {
    backgroundColor: colors.inkSoft,
    padding: spacing.md,
    borderRadius: 4,
  },
  actions: { gap: spacing.sm },
});
