import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { VehicleTile } from '@/src/components/VehicleTile';
import { getDealerBySlug } from '@/src/api/dealers';
import { listVehicles } from '@/src/api/vehicles';
import { useRouter } from 'expo-router';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function DealerProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam, slug } = useLocalSearchParams<{
    locale: string;
    slug: string;
  }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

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
        limit: 12,
      }),
    enabled: !!dealer.data?.id,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        {dealer.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : dealer.isError ? (
          <ErrorState error={dealer.error} onRetry={() => void dealer.refetch()} />
        ) : dealer.data ? (
          <>
            <AppText variant="title">{dealer.data.business_name}</AppText>
            <AppText muted>
              {[dealer.data.emirate, dealer.data.city].filter(Boolean).join(' · ')}
            </AppText>
            <AppText>{dealer.data.description || t('cms.stub')}</AppText>
            <AppText variant="title" style={{ marginTop: spacing.lg }}>
              {t('browse.title')}
            </AppText>
            <View style={styles.grid}>
              {(inventory.data?.data ?? []).map((v) => (
                <View key={v.id} style={styles.item}>
                  <VehicleTile
                    vehicle={v}
                    onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                  />
                </View>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  item: { width: '47%', minWidth: 150 },
});
