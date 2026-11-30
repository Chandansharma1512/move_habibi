import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { VehicleTile } from '@/src/components/VehicleTile';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listVehicles } from '@/src/api/vehicles';
import { colors, emirateOptions, spacing } from '@/src/theme/tokens';
import type { ListingType, Locale, VehicleSort } from '@/src/types/api';

export default function BrowseScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const params = useLocalSearchParams<{
    locale: string;
    q?: string;
    emirate?: string;
    price_max?: string;
    listing_type?: string;
    sort?: string;
  }>();
  const locale = (params.locale === 'ar' ? 'ar' : 'en') as Locale;

  const [listingType, setListingType] = useState<ListingType | 'all'>(
    params.listing_type === 'private' || params.listing_type === 'dealer'
      ? params.listing_type
      : 'all',
  );
  const [sort, setSort] = useState<VehicleSort>(
    (params.sort as VehicleSort) || 'newest',
  );
  const [q, setQ] = useState(params.q ?? '');
  const [emirate, setEmirate] = useState(params.emirate ?? '');
  const [priceMax, setPriceMax] = useState(params.price_max ?? '');
  const [yearMin, setYearMin] = useState('');
  const [applied, setApplied] = useState(0);
  const [page, setPage] = useState(1);

  const filters = useMemo(
    () => ({
      q: q || undefined,
      emirate: emirate || undefined,
      price_max: priceMax ? Number(priceMax) : undefined,
      year_min: yearMin ? Number(yearMin) : undefined,
      listing_type: listingType === 'all' ? undefined : listingType,
      sort,
      page,
      limit: 12,
    }),
    [q, emirate, priceMax, yearMin, listingType, sort, page, applied],
  );

  const query = useQuery({
    queryKey: ['vehicles', 'browse', filters],
    queryFn: () => listVehicles(filters),
  });

  const reset = () => {
    setQ('');
    setEmirate('');
    setPriceMax('');
    setYearMin('');
    setListingType('all');
    setSort('newest');
    setPage(1);
    setApplied((n) => n + 1);
  };

  const filterPanel = (
    <View style={styles.filters}>
      <AppText variant="title">{t('browse.filters')}</AppText>
      <TextField label={t('home.searchCars')} value={q} onChangeText={setQ} />
      <TextField
        label={t('home.emirate')}
        value={emirate}
        onChangeText={setEmirate}
        placeholder={emirateOptions.join(', ')}
      />
      <TextField
        label={t('home.priceUpTo')}
        value={priceMax}
        onChangeText={setPriceMax}
        keyboardType="numeric"
      />
      <TextField
        label={t('sell.year')}
        value={yearMin}
        onChangeText={setYearMin}
        keyboardType="numeric"
        placeholder="Min year"
      />
      <View style={styles.filterActions}>
        <Button
          label={t('browse.apply')}
          onPress={() => {
            setPage(1);
            setApplied((n) => n + 1);
          }}
        />
        <Button label={t('browse.reset')} variant="secondary" onPress={reset} />
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <View style={[styles.body, isWide && styles.bodyWide]}>
        {isWide ? filterPanel : null}
        <ScrollView style={styles.results} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
          <AppText variant="title">{t('browse.title')}</AppText>

          <View style={styles.segments}>
            {(['all', 'private', 'dealer'] as const).map((key) => (
              <Pressable
                key={key}
                onPress={() => {
                  setListingType(key);
                  setPage(1);
                  setApplied((n) => n + 1);
                }}
                style={[styles.segment, listingType === key && styles.segmentActive]}
              >
                <AppText
                  variant="label"
                  style={{ color: listingType === key ? colors.paper : colors.ink }}
                >
                  {t(`browse.${key}`)}
                </AppText>
              </Pressable>
            ))}
          </View>

          {!isWide ? (
            <View style={styles.mobileFilters}>{filterPanel}</View>
          ) : null}

          <View style={styles.metaRow}>
            <AppText variant="caption">
              {query.data?.meta?.total ?? '—'} {t('browse.results')}
            </AppText>
            <Pressable
              onPress={() => {
                const next: VehicleSort =
                  sort === 'newest'
                    ? 'price_asc'
                    : sort === 'price_asc'
                      ? 'price_desc'
                      : 'newest';
                setSort(next);
                setPage(1);
              }}
            >
              <AppText variant="label">
                {t('browse.sort')}:{' '}
                {sort === 'price_asc'
                  ? t('browse.priceAsc')
                  : sort === 'price_desc'
                    ? t('browse.priceDesc')
                    : t('browse.newest')}{' '}
                ▾
              </AppText>
            </Pressable>
          </View>

          {query.isLoading ? (
            <ActivityIndicator color={colors.tealInk} />
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : (query.data?.data?.length ?? 0) === 0 ? (
            <EmptyState
              message={t('browse.empty')}
              actionLabel={t('browse.clearFilters')}
              onAction={reset}
            />
          ) : (
            <View style={styles.grid}>
              {query.data!.data.map((v) => (
                <View key={v.id} style={styles.gridItem}>
                  <VehicleTile
                    vehicle={v}
                    onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                  />
                </View>
              ))}
            </View>
          )}

          {query.data?.meta?.hasNextPage ? (
            <Button
              label={t('browse.loadMore')}
              variant="secondary"
              onPress={() => setPage((p) => p + 1)}
            />
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  body: { flex: 1 },
  bodyWide: { flexDirection: 'row' },
  filters: {
    width: 280,
    padding: spacing.md,
    borderEndWidth: StyleSheet.hairlineWidth,
    borderEndColor: colors.line,
    backgroundColor: colors.paper,
    gap: spacing.xs,
  },
  mobileFilters: {
    backgroundColor: colors.paper,
    padding: spacing.md,
    borderRadius: 4,
  },
  filterActions: { gap: spacing.sm },
  results: { flex: 1 },
  segments: { flexDirection: 'row', gap: spacing.sm },
  segment: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
  },
  segmentActive: {
    backgroundColor: colors.tealInk,
    borderColor: colors.tealInk,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  gridItem: { width: '47%', minWidth: 150, maxWidth: 300 },
});
