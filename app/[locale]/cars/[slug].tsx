import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { getVehicleBySlug } from '@/src/api/vehicles';
import { addFavorite, removeFavorite, listFavorites } from '@/src/api/favorites';
import { startConversation } from '@/src/api/chat';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed, formatKm, vehiclePhoto, vehicleTitle } from '@/src/utils/format';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function VehicleDetailScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const { locale: localeParam, slug } = useLocalSearchParams<{
    locale: string;
    slug: string;
  }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const { user } = useAuth();
  const qc = useQueryClient();
  const [photoIndex, setPhotoIndex] = useState(0);

  const query = useQuery({
    queryKey: ['vehicle', slug],
    queryFn: () => getVehicleBySlug(String(slug)),
    enabled: !!slug,
  });

  const favorites = useQuery({
    queryKey: ['favorites'],
    queryFn: listFavorites,
    enabled: !!user,
  });

  const vehicle = query.data;
  const isSaved = !!vehicle && (favorites.data ?? []).some((v) => v.id === vehicle.id);

  const favMutation = useMutation({
    mutationFn: async () => {
      if (!vehicle) return;
      if (isSaved) await removeFavorite(vehicle.id);
      else await addFavorite(vehicle.id);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const chatMutation = useMutation({
    mutationFn: async () => {
      if (!vehicle) return null;
      return startConversation({ vehicle_id: vehicle.id });
    },
    onSuccess: (conv) => {
      if (conv?.id) router.push(`/${locale}/account/messages/${conv.id}` as `/`);
    },
  });

  const photos = vehicle?.photos?.length
    ? vehicle.photos
    : vehiclePhoto(vehicle!)
      ? [{ id: 'primary', url: vehiclePhoto(vehicle!)! }]
      : [];

  return (
    <View style={styles.screen}>
      <SiteHeader />
      {query.isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !vehicle ? (
        <AppText style={{ padding: spacing.lg }}>{t('detail.unavailable')}</AppText>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }}>
          {vehicle.status === 'expired' ? (
            <View style={styles.banner}>
              <AppText style={{ color: colors.paper }}>{t('detail.ended')}</AppText>
            </View>
          ) : null}

          <View style={[styles.main, isWide && styles.mainWide]}>
            <View style={[styles.gallery, isWide && { flex: 1.2 }]}>
              <View style={styles.stage}>
                {photos[photoIndex]?.url ? (
                  <Image
                    source={{ uri: photos[photoIndex].url }}
                    style={styles.mainPhoto}
                    contentFit="cover"
                  />
                ) : (
                  <View style={[styles.mainPhoto, { backgroundColor: colors.inkSoft }]} />
                )}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbs}>
                {photos.map((p, i) => (
                  <Pressable key={p.id} onPress={() => setPhotoIndex(i)}>
                    <Image
                      source={{ uri: p.url }}
                      style={[styles.thumb, i === photoIndex && styles.thumbActive]}
                      contentFit="cover"
                    />
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={[styles.side, isWide && { flex: 1 }]}>
              <AppText variant="title">
                {vehicleTitle(vehicle, i18n.language === 'ar' ? 'ar' : 'en')}
              </AppText>
              <AppText variant="price" style={{ fontSize: 28 }}>
                {formatAed(vehicle.price_aed, locale)}
              </AppText>
              <AppText variant="caption">
                {[
                  vehicle.emirate,
                  formatKm(vehicle.mileage_km),
                  vehicle.transmission,
                  vehicle.listing_type === 'dealer'
                    ? t('browse.dealer')
                    : t('detail.privateSeller'),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>

              <View style={styles.actions}>
                <Button
                  label={t('detail.messageSeller')}
                  loading={chatMutation.isPending}
                  onPress={() => {
                    if (!user) {
                      router.push(`/${locale}/auth/login` as `/`);
                      return;
                    }
                    void chatMutation.mutateAsync();
                  }}
                />
                <Button
                  label={isSaved ? t('detail.saved') : t('detail.save')}
                  variant="secondary"
                  onPress={() => {
                    if (!user) {
                      router.push(`/${locale}/auth/login` as `/`);
                      return;
                    }
                    void favMutation.mutateAsync();
                  }}
                />
              </View>
              <Pressable>
                <AppText variant="caption" style={{ color: colors.sandDeep }}>
                  {t('detail.report')}
                </AppText>
              </Pressable>
            </View>
          </View>

          <View style={styles.block}>
            <AppText variant="title">{t('detail.overview')}</AppText>
            <Spec label={t('sell.year')} value={String(vehicle.year)} />
            <Spec label={t('sell.trim')} value={vehicle.trim} />
            <Spec label={t('sell.colour')} value={locale === 'ar' ? vehicle.colour_ar || vehicle.colour : vehicle.colour} />
            <Spec label={t('sell.fuel')} value={vehicle.fuel_type} />
            <Spec label={t('sell.body')} value={vehicle.body_type} />
            <Spec label="Doors" value={vehicle.doors != null ? String(vehicle.doors) : null} />
            <Spec label="Seats" value={vehicle.seats != null ? String(vehicle.seats) : null} />
            <Spec label="Engine" value={vehicle.engine_size} />
            <Spec label="HP" value={vehicle.horsepower != null ? String(vehicle.horsepower) : null} />
          </View>

          <View style={styles.block}>
            <AppText variant="title">{t('detail.condition')}</AppText>
            <Spec
              label="Accident history"
              value={
                vehicle.accident_history == null
                  ? null
                  : vehicle.accident_history
                    ? t('common.yes')
                    : t('common.no')
              }
            />
            {vehicle.accident_details ? (
              <AppText variant="caption">{vehicle.accident_details}</AppText>
            ) : null}
            <Spec
              label="Service history"
              value={
                vehicle.service_history == null
                  ? null
                  : vehicle.service_history
                    ? t('common.yes')
                    : t('common.no')
              }
            />
            <Spec
              label="Warranty"
              value={
                vehicle.warranty == null
                  ? null
                  : vehicle.warranty
                    ? t('common.yes')
                    : t('common.no')
              }
            />
            <Spec
              label="Outstanding finance"
              value={
                vehicle.outstanding_finance == null
                  ? null
                  : vehicle.outstanding_finance
                    ? t('common.yes')
                    : t('common.no')
              }
            />
          </View>

          <View style={styles.block}>
            <AppText variant="title">{t('detail.description')}</AppText>
            <AppText>
              {locale === 'ar'
                ? vehicle.description_ar || vehicle.description || '—'
                : vehicle.description || '—'}
            </AppText>
          </View>

          {vehicle.dealer || vehicle.listing_type === 'dealer' ? (
            <View style={styles.block}>
              <AppText variant="title">{t('nav.dealers')}</AppText>
              <AppText>
                {vehicle.dealer?.business_name || 'Dealer'}
                {vehicle.dealer?.verified ? ' · verified' : ''}
              </AppText>
              {vehicle.dealer?.slug ? (
                <Button
                  label={t('home.allDealers')}
                  variant="secondary"
                  onPress={() =>
                    router.push(`/${locale}/dealers/${vehicle.dealer!.slug}` as `/`)
                  }
                />
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

function Spec({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.specRow}>
      <AppText variant="caption" style={{ width: 140 }}>
        {label}
      </AppText>
      <AppText variant="label" style={{ flex: 1 }}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  banner: {
    backgroundColor: colors.inkSoft,
    padding: spacing.md,
  },
  main: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  mainWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  gallery: { gap: spacing.sm },
  stage: {
    backgroundColor: colors.line,
    borderRadius: 4,
    overflow: 'hidden',
  },
  mainPhoto: { width: '100%', aspectRatio: 4 / 3 },
  thumbs: { flexGrow: 0 },
  thumb: {
    width: 72,
    height: 54,
    marginEnd: spacing.sm,
    borderRadius: 4,
    opacity: 0.7,
  },
  thumbActive: {
    opacity: 1,
    borderWidth: 2,
    borderColor: colors.sand,
  },
  side: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  block: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  specRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: 6,
  },
});
