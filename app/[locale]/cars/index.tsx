import React, { useCallback, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { VehicleTile } from '@/src/components/VehicleTile';
import { SkeletonTile } from '@/src/components/SkeletonTile';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { VehicleFiltersForm } from '@/src/components/VehicleFiltersForm';
import { listVehicles } from '@/src/api/vehicles';
import { colors, radii, spacing } from '@/src/theme/tokens';
import {
  SORT_OPTIONS,
  browseQueryString,
  emptyBrowseFilters,
  filtersFromParams,
  toVehicleFilters,
  type BrowseFilterState,
} from '@/src/utils/vehicleFilters';
import type { Locale, VehicleSort } from '@/src/types/api';

export default function BrowseScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const params = useLocalSearchParams();
  const locale = (params.locale === 'ar' ? 'ar' : 'en') as Locale;

  const initial = useMemo(() => filtersFromParams(params as Record<string, string | string[] | undefined>), []);
  const [draft, setDraft] = useState<BrowseFilterState>(initial);
  const [applied, setApplied] = useState<BrowseFilterState>(initial);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const syncUrl = useCallback(
    (state: BrowseFilterState) => {
      router.replace(`/${locale}/cars${browseQueryString(state)}` as `/`);
    },
    [locale, router],
  );

  const applyFilters = (next: BrowseFilterState = draft) => {
    setApplied(next);
    setDraft(next);
    setFiltersOpen(false);
    syncUrl(next);
  };

  const reset = () => {
    const cleared = emptyBrowseFilters();
    setDraft(cleared);
    setApplied(cleared);
    setFiltersOpen(false);
    syncUrl(cleared);
  };

  const setListingType = (listing_type: BrowseFilterState['listing_type']) => {
    const next = { ...applied, listing_type };
    setDraft(next);
    setApplied(next);
    syncUrl(next);
  };

  const setSort = (sort: VehicleSort) => {
    const next = { ...applied, sort };
    setDraft(next);
    setApplied(next);
    setSortOpen(false);
    syncUrl(next);
  };

  const query = useInfiniteQuery({
    queryKey: ['vehicles', 'browse', applied],
    queryFn: ({ pageParam }) =>
      listVehicles(toVehicleFilters(applied, pageParam as number, 12)),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta?.hasNextPage ? (last.meta.page ?? 1) + 1 : undefined,
  });

  const vehicles = query.data?.pages.flatMap((p) => p.data) ?? [];
  const total = query.data?.pages[0]?.meta?.total;

  const filterPanel = (
    <VehicleFiltersForm
      title={t('browse.filters')}
      value={draft}
      onChange={setDraft}
      onApply={() => applyFilters()}
      onReset={reset}
    />
  );

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <View style={[styles.body, isWide && styles.bodyWide]}>
        {isWide ? <View style={styles.filtersCol}>{filterPanel}</View> : null}

        <ScrollView
          style={styles.results}
          contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl }}
        >
          <AppText variant="title">{t('browse.title')}</AppText>

          <View style={styles.segments}>
            {(['all', 'private', 'dealer'] as const).map((key) => (
              <Pressable
                key={key}
                onPress={() => setListingType(key)}
                style={[styles.segment, applied.listing_type === key && styles.segmentActive]}
              >
                <AppText
                  variant="label"
                  style={{ color: applied.listing_type === key ? colors.paper : colors.ink }}
                >
                  {t(`browse.${key}`)}
                </AppText>
              </Pressable>
            ))}
          </View>

          {!isWide ? (
            <View style={styles.mobileActions}>
              <Button
                label={t('browse.filters')}
                variant="secondary"
                onPress={() => setFiltersOpen(true)}
                style={{ flex: 1 }}
              />
              <Button
                label={`${t('browse.sort')}: ${t(
                  SORT_OPTIONS.find((s) => s.value === applied.sort)?.labelKey ?? 'browse.newest',
                )}`}
                variant="secondary"
                onPress={() => setSortOpen((v) => !v)}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}

          <View style={styles.metaRow}>
            <AppText variant="caption">
              {total != null ? total : '—'} {t('browse.results')}
            </AppText>
            {isWide ? (
              <Pressable onPress={() => setSortOpen((v) => !v)}>
                <AppText variant="label">
                  {t('browse.sort')}:{' '}
                  {t(
                    SORT_OPTIONS.find((s) => s.value === applied.sort)?.labelKey ??
                      'browse.newest',
                  )}{' '}
                  ▾
                </AppText>
              </Pressable>
            ) : null}
          </View>

          {sortOpen ? (
            <View style={styles.sortMenu}>
              {SORT_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  onPress={() => setSort(opt.value)}
                  style={[
                    styles.sortOption,
                    applied.sort === opt.value && styles.sortOptionActive,
                  ]}
                >
                  <AppText variant="label">{t(opt.labelKey)}</AppText>
                </Pressable>
              ))}
            </View>
          ) : null}

          {query.isLoading ? (
            <View style={styles.grid}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={styles.gridItem}>
                  <SkeletonTile />
                </View>
              ))}
            </View>
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : vehicles.length === 0 ? (
            <EmptyState
              message={t('browse.empty')}
              actionLabel={t('browse.clearFilters')}
              onAction={reset}
            />
          ) : (
            <View style={styles.grid}>
              {vehicles.map((v, i) => (
                <View key={v.id} style={styles.gridItem}>
                  <VehicleTile
                    vehicle={v}
                    placeholderIndex={i}
                    onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                  />
                </View>
              ))}
            </View>
          )}

          {query.hasNextPage ? (
            <Button
              label={t('browse.loadMore')}
              variant="secondary"
              loading={query.isFetchingNextPage}
              onPress={() => void query.fetchNextPage()}
            />
          ) : null}
        </ScrollView>
      </View>

      <Modal
        visible={!isWide && filtersOpen}
        animationType="slide"
        onRequestClose={() => setFiltersOpen(false)}
      >
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <AppText variant="title">{t('browse.filters')}</AppText>
            <Pressable onPress={() => setFiltersOpen(false)}>
              <AppText variant="label" style={{ color: colors.sandDeep }}>
                {t('home.closeFilters')}
              </AppText>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}>
            {filterPanel}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  body: { flex: 1 },
  bodyWide: { flexDirection: 'row' },
  filtersCol: {
    width: 280,
    padding: spacing.md,
    borderEndWidth: StyleSheet.hairlineWidth,
    borderEndColor: colors.line,
    backgroundColor: colors.paper,
  },
  results: { flex: 1 },
  segments: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  segment: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.sm,
  },
  segmentActive: {
    backgroundColor: colors.tealInk,
    borderColor: colors.tealInk,
  },
  mobileActions: { flexDirection: 'row', gap: spacing.sm },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sortMenu: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  sortOption: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  sortOptionActive: { backgroundColor: colors.mist },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  gridItem: { width: '47%', minWidth: 150, maxWidth: 320, flexGrow: 1 },
  sheet: { flex: 1, backgroundColor: colors.mist, paddingTop: spacing.xl },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
});
