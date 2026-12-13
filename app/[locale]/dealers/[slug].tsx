import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { VehicleTile } from '@/src/components/VehicleTile';
import { getDealerBySlug } from '@/src/api/dealers';
import { listVehicles } from '@/src/api/vehicles';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import type { Locale } from '@/src/types/api';

export default function DealerProfileScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { locale: localeParam, slug } = useLocalSearchParams<{
    locale: string;
    slug: string;
  }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const dealer = useQuery({
    queryKey: ['dealer', slug],
    queryFn: () => getDealerBySlug(String(slug)),
    enabled: !!slug,
  });

  const inventory = useQuery({
    queryKey: ['vehicles', 'dealer', dealer.data?.id],
    queryFn: () =>
      listVehicles({
        listing_type: 'dealer',
        dealer_profile_id: dealer.data!.id,
        sort: 'newest',
        limit: 24,
      }),
    enabled: !!dealer.data?.id,
  });

  const name =
    dealer.data &&
    (i18n.language === 'ar' && dealer.data.business_name_ar
      ? dealer.data.business_name_ar
      : dealer.data.business_name);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        {dealer.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : dealer.isError ? (
          <ErrorState error={dealer.error} onRetry={() => void dealer.refetch()} />
        ) : dealer.data ? (
          <>
            {dealer.data.cover_image_url ? (
              <Image
                source={{ uri: dealer.data.cover_image_url }}
                style={[styles.cover, { maxWidth: Math.min(width - spacing.md * 2, 960) }]}
                contentFit="cover"
              />
            ) : null}
            <View style={styles.headerRow}>
              {dealer.data.logo_url ? (
                <Image
                  source={{ uri: dealer.data.logo_url }}
                  style={styles.logo}
                  contentFit="contain"
                />
              ) : null}
              <View style={{ flex: 1, gap: 4 }}>
                <AppText variant="title">{name}</AppText>
                <AppText muted>
                  {[
                    dealer.data.emirate,
                    dealer.data.city,
                    dealer.data.verified ? t('dealers.verified') : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </AppText>
              </View>
            </View>
            <AppText>
              {dealer.data.description || t('cms.stub')}
            </AppText>

            <AppText variant="title" style={{ marginTop: spacing.lg }}>
              {t('dealers.inventory')}
            </AppText>
            {inventory.isLoading ? (
              <ActivityIndicator color={colors.tealInk} />
            ) : inventory.isError ? (
              <ErrorState
                error={inventory.error}
                onRetry={() => void inventory.refetch()}
              />
            ) : (inventory.data?.data?.length ?? 0) === 0 ? (
              <EmptyState message={t('dealers.inventoryEmpty')} />
            ) : (
              <View style={styles.grid}>
                {inventory.data!.data.map((v) => (
                  <View key={v.id} style={styles.item}>
                    <VehicleTile
                      vehicle={v}
                      onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                    />
                  </View>
                ))}
              </View>
            )}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.sm },
  cover: {
    width: '100%',
    aspectRatio: 21 / 9,
    borderRadius: radii.sm,
    backgroundColor: colors.inkSoft,
    marginBottom: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    backgroundColor: colors.paper,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  item: { width: '47%', minWidth: 150 },
});
