import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { VehicleTile } from '@/src/components/VehicleTile';
import { ErrorState } from '@/src/components/ErrorState';
import { listVehicles } from '@/src/api/vehicles';
import { listDealers } from '@/src/api/dealers';
import { colors, emirateOptions, radii, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function HomeScreen() {
  const { t } = useTranslation();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [q, setQ] = useState('');
  const [emirate, setEmirate] = useState('');
  const [priceMax, setPriceMax] = useState('');

  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(rise, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [rise]);

  const featured = useQuery({
    queryKey: ['vehicles', 'featured'],
    queryFn: () => listVehicles({ sort: 'newest', limit: 6 }),
  });

  const dealers = useQuery({
    queryKey: ['dealers', 'home'],
    queryFn: () => listDealers({ limit: 6 }),
  });

  const runSearch = () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (emirate) params.set('emirate', emirate);
    if (priceMax) params.set('price_max', priceMax);
    const qs = params.toString();
    router.push(`/${locale}/cars${qs ? `?${qs}` : ''}` as `/`);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      <View style={styles.hero}>
        <LinearGradient
          colors={['#1A2429', '#0B1215', '#0E3D45']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['transparent', 'rgba(11,18,21,0.55)']}
          style={StyleSheet.absoluteFill}
        />
        <SiteHeader overHero />
        <View style={[styles.heroContent, isWide && styles.heroContentWide]}>
          <AppText variant="display" style={styles.brand}>
            {t('brand').toUpperCase()}
          </AppText>
          <AppText variant="title" style={styles.tagline}>
            {t('tagline')}
          </AppText>
          <AppText style={styles.support}>{t('supportLine')}</AppText>

          <Animated.View
            style={[
              styles.searchRow,
              isWide && styles.searchRowWide,
              {
                opacity: rise,
                transform: [
                  {
                    translateY: rise.interpolate({
                      inputRange: [0, 1],
                      outputRange: [8, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder={t('home.searchCars')}
              placeholderTextColor={colors.muted}
              style={styles.searchInput}
              accessibilityLabel={t('home.searchCars')}
              onSubmitEditing={runSearch}
            />
            {isWide ? (
              <>
                <View style={styles.divider} />
                <TextInput
                  value={emirate}
                  onChangeText={setEmirate}
                  placeholder={t('home.emirate')}
                  placeholderTextColor={colors.muted}
                  style={styles.searchInput}
                  accessibilityLabel={t('home.emirate')}
                />
                <View style={styles.divider} />
                <TextInput
                  value={priceMax}
                  onChangeText={setPriceMax}
                  placeholder={t('home.priceUpTo')}
                  placeholderTextColor={colors.muted}
                  keyboardType="numeric"
                  style={styles.searchInput}
                  accessibilityLabel={t('home.priceUpTo')}
                />
              </>
            ) : null}
            <Button label={t('home.search')} onPress={runSearch} style={styles.searchBtn} />
          </Animated.View>

          {!isWide ? (
            <Pressable onPress={runSearch} style={{ marginTop: spacing.sm }}>
              <AppText style={{ color: colors.sand }}>{t('home.openFilters')}</AppText>
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => router.push(`/${locale}/sell/details` as `/`)}
            style={{ marginTop: spacing.md }}
          >
            <AppText style={{ color: colors.sand }}>
              {t('home.sellYourCar')} →
            </AppText>
          </Pressable>

          {!isWide ? (
            <AppText variant="caption" style={{ color: 'rgba(247,250,251,0.7)', marginTop: spacing.sm }}>
              {emirateOptions.slice(0, 3).join(' · ')}…
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <AppText variant="title">{t('home.justListed')}</AppText>
          <Pressable onPress={() => router.push(`/${locale}/cars` as `/`)}>
            <AppText variant="label" style={{ color: colors.sandDeep }}>
              {t('home.viewAllCars')} →
            </AppText>
          </Pressable>
        </View>
        {featured.isError ? (
          <ErrorState error={featured.error} onRetry={() => void featured.refetch()} />
        ) : (
          <View style={styles.grid}>
            {(featured.data?.data ?? []).map((v) => (
              <View key={v.id} style={styles.gridItem}>
                <VehicleTile
                  vehicle={v}
                  onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                />
              </View>
            ))}
            {!featured.isLoading && (featured.data?.data?.length ?? 0) === 0 ? (
              <AppText muted>{t('common.apiUnavailable')}</AppText>
            ) : null}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <AppText variant="title">{t('home.fromDealers')}</AppText>
          <Pressable onPress={() => router.push(`/${locale}/dealers` as `/`)}>
            <AppText variant="label" style={{ color: colors.sandDeep }}>
              {t('home.allDealers')} →
            </AppText>
          </Pressable>
        </View>
        {dealers.isError ? (
          <ErrorState error={dealers.error} onRetry={() => void dealers.refetch()} />
        ) : (
          <View style={styles.dealerRow}>
            {(dealers.data?.data ?? []).map((d) => (
              <Pressable
                key={d.id}
                onPress={() =>
                  router.push(`/${locale}/dealers/${d.slug || d.id}` as `/`)
                }
                style={styles.dealerChip}
              >
                <AppText variant="label">{d.business_name}</AppText>
                <AppText variant="caption">{d.emirate}</AppText>
              </Pressable>
            ))}
            {!dealers.isLoading && (dealers.data?.data?.length ?? 0) === 0 ? (
              <AppText muted>{t('dealers.empty')}</AppText>
            ) : null}
          </View>
        )}
      </View>

      <View style={styles.sellStrip}>
        <View style={styles.sellRule} />
        <AppText variant="title" style={{ color: colors.paper }}>
          {t('home.sellStripTitle')}
        </AppText>
        <AppText style={{ color: 'rgba(247,250,251,0.85)' }}>
          {t('home.sellStripBody')}
        </AppText>
        <Button
          label={t('home.start')}
          onPress={() => router.push(`/${locale}/sell/details` as `/`)}
          style={{ alignSelf: 'flex-start', marginTop: spacing.sm }}
        />
      </View>

      <View style={styles.footer}>
        {[
          ['about', t('nav.about')],
          ['contact', t('nav.contact')],
          ['faqs', t('nav.faqs')],
          ['terms', t('nav.terms')],
          ['privacy', t('nav.privacy')],
        ].map(([slug, label]) => (
          <Pressable key={slug} onPress={() => router.push(`/${locale}/${slug}` as `/`)}>
            <AppText variant="caption">{label}</AppText>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  hero: {
    minHeight: 520,
    paddingTop: 64,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  heroContent: { maxWidth: 720, gap: spacing.sm, marginTop: spacing.lg },
  heroContentWide: { marginHorizontal: spacing.xl, maxWidth: 900 },
  brand: { color: colors.paper, fontSize: 44, letterSpacing: 0.6 },
  tagline: { color: colors.paper, fontSize: 28 },
  support: { color: 'rgba(247,250,251,0.85)', maxWidth: 480 },
  searchRow: {
    marginTop: spacing.md,
    backgroundColor: colors.heroSearchBg,
    borderRadius: radii.sm,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  searchRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    color: colors.ink,
    fontSize: 16,
  },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.line,
  },
  searchBtn: {
    minHeight: 44,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gridItem: {
    width: '47%',
    minWidth: 160,
    maxWidth: 280,
  },
  dealerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dealerChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    minWidth: 140,
  },
  sellStrip: {
    backgroundColor: colors.inkSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  sellRule: {
    height: 2,
    width: 48,
    backgroundColor: colors.sand,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.lg,
  },
});
