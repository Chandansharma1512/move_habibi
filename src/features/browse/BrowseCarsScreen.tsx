import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiteHeader } from '@/src/components/SiteHeader';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { SegmentedControl } from '@/src/components/layout/SegmentedControl';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { VehicleTile } from '@/src/components/VehicleTile';
import { SkeletonTile } from '@/src/components/SkeletonTile';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { SeoHead } from '@/src/components/SeoHead';
import { VehicleFiltersForm } from '@/src/components/VehicleFiltersForm';
import { listVehicles } from '@/src/api/vehicles';
import { colors, layout, radii, shadows, spacing } from '@/src/theme/tokens';
import { nativeInset } from '@/src/utils/safeArea';
import {
  SORT_OPTIONS,
  browseQueryString,
  emptyBrowseFilters,
  filtersFromParams,
  matchesLocalFilters,
  toVehicleFilters,
  type BrowseFilterState,
} from '@/src/utils/vehicleFilters';
import type { Locale, Vehicle, VehicleSort } from '@/src/types/api';

function activeFilterChips(state: BrowseFilterState, t: (k: string) => string) {
  const chips: { key: string; label: string; clear: Partial<BrowseFilterState> }[] = [];
  if (state.q) chips.push({ key: 'q', label: state.q, clear: { q: '' } });
  if (state.emirate)
    chips.push({ key: 'emirate', label: state.emirate, clear: { emirate: '' } });
  if (state.price_max)
    chips.push({
      key: 'price_max',
      label: `${t('home.priceUpTo')} ${state.price_max}`,
      clear: { price_max: '' },
    });
  if (state.price_min)
    chips.push({
      key: 'price_min',
      label: `${t('filters.priceMin')} ${state.price_min}`,
      clear: { price_min: '' },
    });
  if (state.year_min || state.year_max) {
    chips.push({
      key: 'year',
      label: [state.year_min || '…', state.year_max || '…'].join('–'),
      clear: { year_min: '', year_max: '' },
    });
  }
  if (state.transmission)
    chips.push({
      key: 'transmission',
      label: state.transmission,
      clear: { transmission: '' },
    });
  if (state.fuel_type)
    chips.push({ key: 'fuel', label: state.fuel_type, clear: { fuel_type: '' } });
  if (state.body_type)
    chips.push({ key: 'body', label: state.body_type, clear: { body_type: '' } });
  if (state.vehicle_type)
    chips.push({
      key: 'vehicle_type',
      label: state.vehicle_type,
      clear: { vehicle_type: '' },
    });
  if (state.colour)
    chips.push({ key: 'colour', label: state.colour, clear: { colour: '' } });
  if (state.regional_specs)
    chips.push({
      key: 'regional_specs',
      label: state.regional_specs,
      clear: { regional_specs: '' },
    });
  if (state.steering)
    chips.push({ key: 'steering', label: state.steering, clear: { steering: '' } });
  return chips;
}

type BrowseCarsScreenProps = {
  /** URL segment for filter sync — tab uses `browse`, legacy/SEO route uses `cars`. */
  pathSegment?: 'browse' | 'cars';
};

export function BrowseCarsScreen({ pathSegment = 'browse' }: BrowseCarsScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 900;
  const numColumns = width >= 1200 ? 3 : width >= 700 ? 2 : 2;
  const params = useLocalSearchParams();
  const locale = (params.locale === 'ar' ? 'ar' : 'en') as Locale;
  const topInset = nativeInset(insets.top);
  const bottomInset = nativeInset(insets.bottom);

  const initial = useMemo(
    () => filtersFromParams(params as Record<string, string | string[] | undefined>),
    [],
  );
  const [draft, setDraft] = useState<BrowseFilterState>(initial);
  const [applied, setApplied] = useState<BrowseFilterState>(initial);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const syncUrl = useCallback(
    (state: BrowseFilterState) => {
      router.replace(`/${locale}/${pathSegment}${browseQueryString(state)}` as `/`);
    },
    [locale, pathSegment, router],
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

  const clearChip = (partial: Partial<BrowseFilterState>) => {
    const next = { ...applied, ...partial };
    setDraft(next);
    setApplied(next);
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

  const vehicles = (query.data?.pages.flatMap((p) => p.data) ?? []).filter((vehicle) =>
    matchesLocalFilters(vehicle, applied),
  );
  const total = query.data?.pages[0]?.meta?.total;
  const chips = activeFilterChips(applied, t);

  const filterPanel = (
    <VehicleFiltersForm
      title={t('browse.filters')}
      value={draft}
      onChange={setDraft}
      onApply={() => applyFilters()}
      onReset={reset}
      stickyActions
    />
  );

  const listHeader = (
    <View style={styles.listHeader}>
      <PageHeader
        title={t('browse.title')}
        eyebrow={t('brand')}
        subtitle={total != null ? `${total} ${t('browse.results')}` : undefined}
      />

      <SegmentedControl
        value={applied.listing_type}
        onChange={setListingType}
        options={[
          { value: 'all', label: t('browse.all') },
          { value: 'private', label: t('browse.private') },
          { value: 'dealer', label: t('browse.dealer') },
        ]}
      />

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
        <AppText variant="caption" style={styles.resultsCount}>
          {total != null ? total : '—'} {t('browse.results')}
        </AppText>
        {isWide ? (
          <Pressable onPress={() => setSortOpen((v) => !v)} style={styles.sortTrigger}>
            <AppText variant="label">
              {t('browse.sort')}:{' '}
              {t(
                SORT_OPTIONS.find((s) => s.value === applied.sort)?.labelKey ?? 'browse.newest',
              )}{' '}
              ▾
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {chips.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {chips.map((chip) => (
            <Pressable
              key={chip.key}
              onPress={() => clearChip(chip.clear)}
              style={styles.filterChip}
            >
              <AppText variant="caption" style={styles.filterChipText}>
                {chip.label} ×
              </AppText>
            </Pressable>
          ))}
          <Pressable onPress={reset} style={styles.clearChip}>
            <AppText variant="caption" style={{ color: colors.sandDeep }}>
              {t('browse.clearFilters')}
            </AppText>
          </Pressable>
        </ScrollView>
      ) : null}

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
      ) : null}
    </View>
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Vehicle; index: number }) => (
      <View style={styles.gridItem}>
        <VehicleTile
          vehicle={item}
          compact
          placeholderIndex={index}
          onPress={() => router.push(`/${locale}/cars/${item.slug}` as `/`)}
        />
      </View>
    ),
    [locale, router],
  );

  return (
    <View style={styles.screen}>
      <SeoHead
        title={t('browse.title')}
        description={t('supportLine')}
        path={`/${locale}/${pathSegment === 'cars' ? 'cars' : 'browse'}`}
        locale={locale}
      />
      <SiteHeader />
      <View style={[styles.body, isWide && styles.bodyWide]}>
        {isWide ? (
          <View style={styles.filtersCol}>
            <ScrollView
              stickyHeaderIndices={[]}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.filtersScroll}
            >
              {filterPanel}
            </ScrollView>
          </View>
        ) : null}

        <FlatList
          key={`browse-${numColumns}`}
          style={styles.results}
          data={query.isLoading || query.isError || vehicles.length === 0 ? [] : vehicles}
          keyExtractor={(item) => String(item.id)}
          numColumns={numColumns}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ListFooterComponent={
            query.hasNextPage ? (
              <View style={styles.footer}>
                <Button
                  label={t('browse.loadMore')}
                  variant="secondary"
                  loading={query.isFetchingNextPage}
                  onPress={() => void query.fetchNextPage()}
                />
              </View>
            ) : (
              <View style={styles.footerSpacer} />
            )
          }
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrap : undefined}
          windowSize={7}
          maxToRenderPerBatch={8}
          initialNumToRender={6}
          removeClippedSubviews
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) {
              void query.fetchNextPage();
            }
          }}
        />
      </View>

      <Modal
        visible={!isWide && filtersOpen}
        animationType="slide"
        onRequestClose={() => setFiltersOpen(false)}
      >
        <View style={[styles.sheet, { paddingTop: topInset + spacing.xl }]}>
          <View style={styles.sheetHeader}>
            <AppText variant="title">{t('browse.filters')}</AppText>
            <Pressable onPress={() => setFiltersOpen(false)}>
              <AppText variant="label" style={{ color: colors.sandDeep }}>
                {t('home.closeFilters')}
              </AppText>
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={{
              padding: spacing.md,
              paddingBottom: spacing.xxl + bottomInset,
            }}
          >
            <VehicleFiltersForm
              value={draft}
              onChange={setDraft}
              onApply={() => applyFilters()}
              onReset={reset}
              stickyActions
            />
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
    width: layout.filterCol,
    borderEndWidth: StyleSheet.hairlineWidth,
    borderEndColor: colors.line,
    backgroundColor: colors.paper,
  },
  filtersScroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  results: { flex: 1, maxWidth: layout.max },
  listContent: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  listHeader: { gap: spacing.md, marginBottom: spacing.sm },
  mobileActions: { flexDirection: 'row', gap: spacing.sm },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultsCount: {
    color: colors.ink,
    fontSize: 13,
    letterSpacing: 0.1,
  },
  sortTrigger: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.sandMuted,
    borderRadius: radii.sm,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  filterChipText: {
    color: colors.ink,
    fontSize: 12,
  },
  clearChip: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  sortMenu: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.md,
    overflow: 'hidden',
    ...shadows.lift,
  },
  sortOption: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  sortOptionActive: { backgroundColor: colors.tealGlow },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.tile },
  gridItem: { flex: 1, minWidth: 148, maxWidth: 380 },
  columnWrap: { gap: spacing.tile },
  footer: { paddingTop: spacing.md, paddingBottom: spacing.lg },
  footerSpacer: { height: spacing.lg },
  sheet: { flex: 1, backgroundColor: colors.mist },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
