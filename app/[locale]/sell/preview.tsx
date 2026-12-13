import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { ApiMediaImage } from '@/src/components/ApiMediaImage';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { SellProgress } from '@/src/features/sell/SellProgress';
import {
  getSellDraftId,
  hydrateSellDraftId,
} from '@/src/features/sell/draftStore';
import { previewVehicle } from '@/src/api/vehicles';
import { formatAed, formatKm, vehiclePhoto, vehicleTitle } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import type { Locale } from '@/src/types/api';

export default function SellPreviewScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const [draftId, setDraftId] = useState<string | null>(getSellDraftId());
  const [ready, setReady] = useState(!!draftId);

  useEffect(() => {
    void (async () => {
      const id = await hydrateSellDraftId();
      setDraftId(id);
      setReady(true);
    })();
  }, []);

  const query = useQuery({
    queryKey: ['vehicle-preview', draftId],
    queryFn: () => previewVehicle(draftId!),
    enabled: ready && !!draftId,
    retry: 1,
  });

  const vehicle = query.data;
  const photos = vehicle
    ? vehicle.photos?.length
      ? [...vehicle.photos].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      : vehiclePhoto(vehicle)
        ? [{ id: 'primary', url: vehiclePhoto(vehicle)! }]
        : []
    : [];

  const yesNo = (v: boolean | null | undefined) => {
    if (v == null) return null;
    return v ? t('common.yes') : t('common.no');
  };

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <SellProgress active="preview" />
        <View style={styles.banner}>
          <AppText style={{ color: colors.paper }}>{t('sell.previewBanner')}</AppText>
        </View>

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
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : vehicle ? (
          <View style={{ gap: spacing.md }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.gallery}>
                {photos.length === 0 ? (
                  <View style={[styles.hero, { width: Math.min(width - 32, 480) }]}>
                    <AppText muted>{t('sell.noPhotosYet')}</AppText>
                  </View>
                ) : (
                  photos.map((p) => (
                    <ApiMediaImage
                      key={p.id}
                      uri={p.url}
                      style={[styles.hero, { width: Math.min(width - 32, 480) }]}
                      contentFit="cover"
                    />
                  ))
                )}
              </View>
            </ScrollView>

            <AppText variant="title">
              {vehicleTitle(vehicle, i18n.language === 'ar' ? 'ar' : 'en')}
            </AppText>
            <AppText variant="price">{formatAed(vehicle.price_aed, locale)}</AppText>
            <AppText variant="caption">
              {[vehicle.emirate, vehicle.city, formatKm(vehicle.mileage_km)]
                .filter(Boolean)
                .join(' · ')}
            </AppText>
            <AppText variant="caption">
              {[
                vehicle.transmission,
                vehicle.fuel_type,
                vehicle.body_type,
                vehicle.colour,
              ]
                .filter(Boolean)
                .join(' · ')}
            </AppText>

            <AppText variant="label">{t('detail.condition')}</AppText>
            <AppText variant="caption">
              {t('detail.accidentHistory')}: {yesNo(vehicle.accident_history) ?? '—'}
              {vehicle.accident_details ? ` — ${vehicle.accident_details}` : ''}
            </AppText>
            <AppText variant="caption">
              {t('detail.serviceHistory')}: {yesNo(vehicle.service_history) ?? '—'}
            </AppText>
            <AppText variant="caption">
              {t('detail.warranty')}: {yesNo(vehicle.warranty) ?? '—'}
            </AppText>
            <AppText variant="caption">
              {t('detail.outstandingFinance')}: {yesNo(vehicle.outstanding_finance) ?? '—'}
            </AppText>

            {(vehicle.description || vehicle.description_ar) && (
              <>
                <AppText variant="label">{t('detail.description')}</AppText>
                <AppText>
                  {i18n.language === 'ar'
                    ? vehicle.description_ar || vehicle.description
                    : vehicle.description || vehicle.description_ar}
                </AppText>
              </>
            )}

            <AppText variant="caption">
              {t('browse.private')}/{t('browse.dealer')}: {vehicle.listing_type} ·{' '}
              {vehicle.status || 'draft'} · {photos.length} {t('sell.photos').toLowerCase()}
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
    borderRadius: radii.sm,
  },
  gallery: { flexDirection: 'row', gap: spacing.sm },
  hero: {
    height: 220,
    borderRadius: radii.sm,
    backgroundColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { gap: spacing.sm },
  gate: { gap: spacing.sm },
});
