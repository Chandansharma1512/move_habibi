import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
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
  heroImage,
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
  const isWide = width >= 900;

  const [draft, setDraft] = useState<BrowseFilterState>(emptyBrowseFilters);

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
      />
      <SiteHeader />

      <View style={[styles.hero, isWide && styles.heroWide]}>
        <Image
          source={heroImage}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="center"
          transition={500}
          cachePolicy="memory-disk"
          recyclingKey="home-hero"
          priority="high"
        />
        <LinearGradient
          colors={['rgba(15,15,14,0.82)', 'rgba(15,15,14,0.45)', 'rgba(15,15,14,0.08)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.heroContent, isWide && styles.heroContentWide]}>
          <AppText variant="overline" style={styles.brandEyebrow}>
            {t('home.eyebrow')}
          </AppText>
          <AppText
            variant="display"
            style={[styles.tagline, !isWide && { fontSize: 36, lineHeight: 40 }]}
          >
            {t('tagline')}
          </AppText>
          <AppText style={styles.support}>{t('supportLine')}</AppText>

          <View style={[styles.searchShell, shadows.soft]}>
            <VehicleFiltersForm
              compact
              title={t('home.findTheOne')}
              applyLabel={t('home.exploreListings')}
              value={draft}
              onChange={setDraft}
              onApply={() => goBrowse()}
              onReset={() => setDraft(emptyBrowseFilters())}
            />
          </View>
        </View>
      </View>

      <View style={[styles.section, isWide && styles.sectionWide]}>
        <View style={styles.sectionHead}>
          <View>
            <AppText variant="title">{t('home.exploreListingsTitle')}</AppText>
            <AppText muted>{t('home.exploreListingsSub')}</AppText>
          </View>
          <Pressable onPress={() => router.push(`/${locale}/browse` as `/`)}>
            <AppText variant="label" style={styles.sectionLink}>
              {t('home.seeAll')}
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
              <View key={v.id} style={[styles.gridItem, isWide && styles.gridItemWide]}>
                <VehicleTile
                  vehicle={v}
                  placeholderIndex={index}
                  onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                />
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.section, isWide && styles.sectionWide, { paddingTop: 0 }]}>
        <AppText variant="title">{t('home.howTitle')}</AppText>
        <AppText muted>{t('home.howSub')}</AppText>
        <View style={[styles.steps, isWide && styles.stepsWide]}>
          {[
            [t('home.step1Title'), t('home.step1Body')],
            [t('home.step2Title'), t('home.step2Body')],
            [t('home.step3Title'), t('home.step3Body')],
          ].map(([title, body], i) => (
            <View key={title} style={styles.step}>
              <AppText style={styles.stepNum}>{i + 1}</AppText>
              <AppText variant="title" style={styles.stepTitle}>
                {title}
              </AppText>
              <AppText muted>{body}</AppText>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.sectionDealers}>
        <View style={[styles.section, isWide && styles.sectionWide, { paddingVertical: 0 }]}>
          <View style={styles.sectionHead}>
            <View>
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
            <AppText muted>
              {dealers.isError ? t('common.apiUnavailable') : t('dealers.empty')}
            </AppText>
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
          <View
            style={[
              styles.sellCopy,
              isWide && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
            ]}
          >
            <View style={{ flex: 1, gap: spacing.sm, maxWidth: 560 }}>
              <AppText variant="title" style={{ color: colors.paper, fontSize: 28 }}>
                {t('home.sellStripTitle')}
              </AppText>
              <AppText style={{ color: 'rgba(247,250,251,0.85)', fontSize: 16 }}>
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
          {t('home.builtForUae')}
        </AppText>
        <AppText muted>{t('home.builtForUaeBody')}</AppText>
      </View>

      <View style={[styles.footerBlock, isWide && styles.sectionWide]}>
        <AppText variant="title" style={styles.footerBrand}>
          {t('brand').toUpperCase()}
        </AppText>
        <AppText muted style={{ maxWidth: 640 }}>
          {t('home.footerBody')}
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  hero: {
    minHeight: 560,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  heroWide: {
    minHeight: 640,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  heroContent: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    gap: spacing.sm,
  },
  heroContentWide: {
    paddingHorizontal: spacing.sm,
  },
  brandEyebrow: {
    color: '#EAC494',
  },
  tagline: {
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  support: {
    color: '#F3EEE5',
    maxWidth: 520,
    marginBottom: spacing.sm,
    fontSize: 17,
    lineHeight: 26,
  },
  searchShell: {
    marginTop: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DDD3C6',
    padding: spacing.md,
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
  steps: { gap: spacing.lg },
  stepsWide: { flexDirection: 'row' },
  step: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  stepNum: {
    color: colors.sand,
    fontSize: 28,
    lineHeight: 32,
  },
  stepTitle: { fontSize: 20, lineHeight: 26 },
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
  },
  sellStrip: {
    backgroundColor: colors.inkSoft,
    paddingVertical: spacing.section,
    paddingHorizontal: spacing.md,
  },
  sellInner: {
    gap: spacing.md,
  },
  sellCopy: {
    gap: spacing.md,
  },
  trust: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  footerBlock: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  footerBrand: {
    letterSpacing: 1.2,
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
