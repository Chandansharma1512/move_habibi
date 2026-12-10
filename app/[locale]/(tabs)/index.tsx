import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiteHeader } from '@/src/components/SiteHeader';
import { SeoHead } from '@/src/components/SeoHead';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { AtmosphereTile, VehicleTile } from '@/src/components/VehicleTile';
import { SkeletonTile } from '@/src/components/SkeletonTile';
import { VehicleFiltersForm } from '@/src/components/VehicleFiltersForm';
import { listVehicles } from '@/src/api/vehicles';
import { listDealers } from '@/src/api/dealers';
import {
  colors,
  heroImageUri,
  layout,
  radii,
  shadows,
  spacing,
} from '@/src/theme/tokens';
import {
  browseQueryString,
  emptyBrowseFilters,
  type BrowseFilterState,
} from '@/src/utils/vehicleFilters';
import type { Locale } from '@/src/types/api';

export default function HomeScreen() {
  const { t } = useTranslation();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 900;
  const topInset = Platform.OS === 'web' ? 0 : insets.top;

  const [draft, setDraft] = useState<BrowseFilterState>(emptyBrowseFilters);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(rise, {
      toValue: 1,
      duration: 480,
      useNativeDriver: true,
    }).start();
  }, [rise]);

  const featured = useQuery({
    queryKey: ['vehicles', 'featured'],
    queryFn: () => listVehicles({ sort: 'newest', limit: 6 }),
  });

  const dealerCars = useQuery({
    queryKey: ['vehicles', 'home-dealers'],
    queryFn: () => listVehicles({ listing_type: 'dealer', sort: 'newest', limit: 3 }),
  });

  const dealers = useQuery({
    queryKey: ['dealers', 'home'],
    queryFn: () => listDealers({ limit: 6 }),
  });

  const goBrowse = (state: BrowseFilterState = draft) => {
    router.push(`/${locale}/browse${browseQueryString(state)}` as `/`);
  };

  const featuredList = featured.data?.data ?? [];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
      showsVerticalScrollIndicator={false}
    >
      <SeoHead
        title={t('brand')}
        description={`${t('tagline')} ${t('supportLine')}`}
        path={`/${locale}`}
        locale={locale}
        image={heroImageUri}
      />
      <View
        style={[
          styles.hero,
          { paddingTop: layout.navHeight + topInset },
          isWide && styles.heroWide,
        ]}
      >
        <Image
          source={{ uri: heroImageUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={500}
          cachePolicy="memory-disk"
          recyclingKey="home-hero"
          priority="high"
        />
        <LinearGradient
          colors={['rgba(10,16,20,0.18)', 'rgba(10,16,20,0.48)', 'rgba(10,16,20,0.92)']}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(208,176,126,0.18)', 'transparent', 'rgba(12,56,64,0.28)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <SiteHeader overHero />

        <View style={[styles.heroContent, isWide && styles.heroContentWide]}>
          <View style={styles.brandMark}>
            <View style={styles.brandAccent} />
            <AppText variant="overline" style={styles.brandEyebrow}>
              UAE · Private & dealer
            </AppText>
          </View>
          <AppText
            variant="display"
            style={[styles.brand, !isWide && { fontSize: 38, lineHeight: 44 }]}
          >
            {t('brand').toUpperCase()}
          </AppText>
          <AppText
            variant="headline"
            style={[styles.tagline, !isWide && { fontSize: 27, lineHeight: 34 }]}
          >
            {t('tagline')}
          </AppText>
          <AppText style={styles.support}>{t('supportLine')}</AppText>

          <Animated.View
            style={[
              styles.searchShell,
              shadows.soft,
              Platform.OS === 'web'
                ? ({ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' } as object)
                : null,
              {
                opacity: rise,
                transform: [
                  {
                    translateY: rise.interpolate({
                      inputRange: [0, 1],
                      outputRange: [14, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {isWide ? (
              <View style={styles.searchRowWide}>
                <SearchField
                  label={t('home.searchCars')}
                  value={draft.q}
                  onChangeText={(q) => setDraft((d) => ({ ...d, q }))}
                  onSubmit={() => goBrowse()}
                  flex={1.3}
                />
                <View style={styles.vDivider} />
                <SearchField
                  label={t('home.emirate')}
                  value={draft.emirate}
                  onChangeText={(emirate) => setDraft((d) => ({ ...d, emirate }))}
                  placeholder="Dubai"
                  flex={1}
                />
                <View style={styles.vDivider} />
                <SearchField
                  label={t('home.priceUpTo')}
                  value={draft.price_max}
                  onChangeText={(price_max) => setDraft((d) => ({ ...d, price_max }))}
                  keyboardType="numeric"
                  placeholder="AED"
                  flex={0.9}
                />
                <Button
                  label={t('home.search')}
                  onPress={() => goBrowse()}
                  style={styles.searchBtn}
                />
              </View>
            ) : (
              <View style={styles.searchRowMobile}>
                <TextInput
                  value={draft.q}
                  onChangeText={(q) => setDraft((d) => ({ ...d, q }))}
                  placeholder={t('home.searchCars')}
                  placeholderTextColor={colors.muted}
                  style={styles.searchInputMobile}
                  onSubmitEditing={() => goBrowse()}
                  accessibilityLabel={t('home.searchCars')}
                />
                <Button label={t('home.search')} onPress={() => goBrowse()} />
              </View>
            )}
          </Animated.View>

          {!isWide ? (
            <Pressable
              onPress={() => setShowMobileFilters((v) => !v)}
              style={styles.heroLink}
            >
              <AppText style={styles.sandLink}>
                {showMobileFilters ? t('home.closeFilters') : t('home.openFilters')}
              </AppText>
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => router.push(`/${locale}/sell/details` as `/`)}
            style={styles.heroLink}
          >
            <AppText style={styles.sandLink}>
              {t('home.sellYourCar')} →
            </AppText>
          </Pressable>
        </View>
      </View>

      {showMobileFilters && !isWide ? (
        <View style={styles.mobileFilterSheet}>
          <VehicleFiltersForm
            compact
            title={t('browse.filters')}
            value={draft}
            onChange={setDraft}
            onApply={() => {
              setShowMobileFilters(false);
              goBrowse();
            }}
            onReset={() => setDraft(emptyBrowseFilters())}
          />
        </View>
      ) : null}

      <View style={[styles.section, isWide && styles.sectionWide]}>
        <View style={styles.sectionHead}>
          <View style={styles.sectionTitleBlock}>
            <View style={styles.sectionRule} />
            <AppText variant="title">{t('home.justListed')}</AppText>
          </View>
          <Pressable onPress={() => router.push(`/${locale}/browse` as `/`)}>
            <AppText variant="label" style={styles.sectionLink}>
              {t('home.viewAllCars')} →
            </AppText>
          </Pressable>
        </View>

        {featured.isLoading ? (
          <View style={styles.grid}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={[styles.gridItem, isWide && styles.gridItemWide]}>
                <SkeletonTile />
              </View>
            ))}
          </View>
        ) : featured.isError || featuredList.length === 0 ? (
          <View style={{ gap: spacing.md }}>
            <AppText muted>
              {featured.isError ? t('common.apiUnavailable') : t('home.featuredEmpty')}
            </AppText>
            {featured.isError ? (
              <Button
                label={t('common.retry')}
                variant="secondary"
                onPress={() => void featured.refetch()}
                style={{ alignSelf: 'flex-start' }}
              />
            ) : null}
            <View style={styles.grid}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={[styles.gridItem, isWide && styles.gridItemWide]}>
                  <AtmosphereTile
                    index={i}
                    label={t('home.viewAllCars')}
                    onPress={() => router.push(`/${locale}/browse` as `/`)}
                  />
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.grid}>
            {featuredList.map((v, index) => (
              <Animated.View
                key={v.id}
                style={[
                  styles.gridItem,
                  isWide && styles.gridItemWide,
                  {
                    opacity: rise,
                    transform: [
                      {
                        translateY: rise.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14 + index * 3, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <VehicleTile
                  vehicle={v}
                  placeholderIndex={index}
                  onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                />
              </Animated.View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.sectionDealers}>
        <View style={[styles.section, isWide && styles.sectionWide, { paddingVertical: 0 }]}>
          <View style={styles.sectionHead}>
            <View style={styles.sectionTitleBlock}>
              <View style={styles.sectionRule} />
              <AppText variant="title">{t('home.fromDealers')}</AppText>
            </View>
            <Pressable onPress={() => router.push(`/${locale}/dealers` as `/`)}>
              <AppText variant="label" style={styles.sectionLink}>
                {t('home.allDealers')} →
              </AppText>
            </Pressable>
          </View>
          {dealers.isLoading ? (
            <View style={styles.grid}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={[styles.gridItem, isWide && styles.gridItemWide]}>
                  <SkeletonTile />
                </View>
              ))}
            </View>
          ) : dealers.isError || (dealers.data?.data?.length ?? 0) === 0 ? (
            <View style={{ gap: spacing.md }}>
              <AppText muted>
                {dealers.isError ? t('common.apiUnavailable') : t('dealers.empty')}
              </AppText>
              <View style={styles.grid}>
                {[0, 1, 2].map((i) => (
                  <View key={i} style={[styles.gridItem, isWide && styles.gridItemWide]}>
                    <AtmosphereTile
                      index={i + 1}
                      label={t('home.allDealers')}
                      onPress={() => router.push(`/${locale}/dealers` as `/`)}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <>
              <View style={styles.dealerRow}>
                {(dealers.data?.data ?? []).map((d) => (
                  <Pressable
                    key={d.id}
                    onPress={() =>
                      router.push(`/${locale}/dealers/${d.slug || d.id}` as `/`)
                    }
                    style={({ pressed }) => [
                      styles.dealerChip,
                      pressed && styles.dealerChipHover,
                    ]}
                  >
                    <View style={styles.dealerMark}>
                      <AppText variant="label" style={{ color: colors.sand }}>
                        {(d.business_name || '?').slice(0, 1).toUpperCase()}
                      </AppText>
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="label">{d.business_name}</AppText>
                      <AppText variant="caption">
                        {[d.emirate, d.verified ? t('dealers.verified') : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </AppText>
                    </View>
                  </Pressable>
                ))}
              </View>
              {(dealerCars.data?.data?.length ?? 0) > 0 ? (
                <View style={[styles.grid, { marginTop: spacing.md }]}>
                  {dealerCars.data!.data.map((v, i) => (
                    <View key={v.id} style={[styles.gridItem, isWide && styles.gridItemWide]}>
                      <VehicleTile
                        vehicle={v}
                        placeholderIndex={i}
                        onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                      />
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </View>
      </View>

      <View style={styles.sellStrip}>
        <View style={[styles.sellInner, isWide && styles.sectionWide]}>
          <View style={styles.sellRule} />
          <View style={[styles.sellCopy, isWide && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <View style={{ flex: 1, gap: spacing.sm, maxWidth: 560 }}>
              <AppText variant="title" style={{ color: colors.paper, fontSize: 28 }}>
                {t('home.sellStripTitle')}
              </AppText>
              <AppText style={{ color: 'rgba(247,250,251,0.85)', fontSize: 17 }}>
                {t('home.sellStripBody')}
              </AppText>
            </View>
            <Button
              label={t('home.start')}
              variant="sand"
              onPress={() => router.push(`/${locale}/sell/details` as `/`)}
              style={{ alignSelf: isWide ? 'center' : 'flex-start', marginTop: isWide ? 0 : spacing.md }}
            />
          </View>
        </View>
      </View>

      <View style={[styles.trust, isWide && styles.sectionWide]}>
        <AppText variant="overline" style={{ color: colors.sandDeep }}>
          Built for the UAE
        </AppText>
        <AppText muted>
          Private sellers · Verified dealers · EN / عربي · AED transparent pricing
        </AppText>
      </View>

      <View style={[styles.footer, isWide && styles.sectionWide]}>
        {[
          ['about', t('nav.about')],
          ['contact', t('nav.contact')],
          ['faqs', t('nav.faqs')],
          ['terms', t('nav.terms')],
          ['privacy', t('nav.privacy')],
        ].map(([slug, label]) => (
          <Pressable key={slug} onPress={() => router.push(`/${locale}/${slug}` as `/`)}>
            <AppText variant="caption" style={{ color: colors.ink }}>
              {label}
            </AppText>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function SearchField({
  label,
  value,
  onChangeText,
  onSubmit,
  placeholder,
  keyboardType,
  flex,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  keyboardType?: 'numeric';
  flex?: number;
}) {
  return (
    <View style={[styles.field, { flex: flex ?? 1 }]}>
      <AppText variant="overline">{label}</AppText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.fieldInput}
        onSubmitEditing={onSubmit}
        keyboardType={keyboardType}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  hero: {
    minHeight: 580,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.md,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  heroWide: {
    minHeight: 680,
    paddingHorizontal: spacing.lg,
  },
  heroContent: {
    maxWidth: 760,
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  heroContentWide: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.sm,
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  brandAccent: {
    width: 28,
    height: 2,
    backgroundColor: colors.sand,
    borderRadius: 1,
  },
  brandEyebrow: {
    color: colors.sand,
  },
  brand: {
    color: colors.paper,
    letterSpacing: 1.4,
  },
  tagline: {
    color: colors.paper,
    opacity: 0.97,
    marginTop: 2,
  },
  support: {
    color: 'rgba(248,251,252,0.84)',
    maxWidth: 500,
    marginBottom: spacing.sm,
    fontSize: 17,
    lineHeight: 26,
  },
  searchShell: {
    marginTop: spacing.md,
    backgroundColor: colors.heroSearchBg,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(208,176,126,0.42)',
  },
  searchRowWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 72,
  },
  searchRowMobile: {
    padding: spacing.sm,
    gap: spacing.sm,
  },
  searchInputMobile: {
    minHeight: 50,
    paddingHorizontal: spacing.md,
    color: colors.ink,
    fontSize: 16,
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  field: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  fieldInput: {
    color: colors.ink,
    fontSize: 15,
    paddingVertical: 2,
    outlineStyle: 'none',
  } as object,
  vDivider: {
    width: 1,
    backgroundColor: colors.line,
    marginVertical: 12,
  },
  searchBtn: {
    alignSelf: 'stretch',
    borderRadius: 0,
    paddingHorizontal: 36,
    minWidth: 140,
  },
  heroLink: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  sandLink: {
    color: colors.sand,
    fontSize: 16,
    letterSpacing: 0.2,
  },
  mobileFilterSheet: {
    marginHorizontal: spacing.md,
    marginTop: -spacing.md,
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.lift,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.section,
    gap: spacing.lg,
  },
  sectionDealers: {
    backgroundColor: colors.paperWarm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingVertical: spacing.section,
    gap: spacing.lg,
  },
  sectionWide: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionTitleBlock: {
    gap: 10,
  },
  sectionRule: {
    width: 36,
    height: 3,
    backgroundColor: colors.sand,
    borderRadius: 2,
  },
  sectionLink: {
    color: colors.sandDeep,
    letterSpacing: 0.15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.tile,
  },
  gridItem: {
    width: '48%',
    minWidth: 148,
    maxWidth: 360,
    flexGrow: 1,
  },
  gridItemWide: {
    width: '23.5%',
    minWidth: 210,
    maxWidth: 280,
    flexGrow: 1,
  },
  dealerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  dealerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    minWidth: 200,
    flexGrow: 1,
    maxWidth: 320,
    ...shadows.card,
  },
  dealerChipHover: {
    borderColor: colors.sand,
  },
  dealerMark: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    backgroundColor: colors.inkSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(208,176,126,0.28)',
  },
  sellStrip: {
    backgroundColor: colors.inkSoft,
    borderTopWidth: 3,
    borderTopColor: colors.sand,
    paddingVertical: spacing.section,
    paddingHorizontal: spacing.md,
  },
  sellInner: {
    gap: spacing.md,
  },
  sellRule: {
    height: 3,
    width: 64,
    backgroundColor: colors.sand,
    borderRadius: 2,
  },
  sellCopy: {
    gap: spacing.md,
  },
  trust: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.lg,
  },
});
