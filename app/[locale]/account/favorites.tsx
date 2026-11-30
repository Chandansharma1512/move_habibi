import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { VehicleTile } from '@/src/components/VehicleTile';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { SeoHead } from '@/src/components/SeoHead';
import { listFavorites } from '@/src/api/favorites';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, layout, spacing } from '@/src/theme/tokens';
import type { Locale, Vehicle } from '@/src/types/api';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const numColumns = isWide ? 3 : 2;
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({
    queryKey: ['favorites'],
    queryFn: listFavorites,
    enabled: !!user,
  });

  const renderItem = useCallback(
    ({ item, index }: { item: Vehicle; index: number }) => (
      <View style={styles.item}>
        <VehicleTile
          vehicle={item}
          placeholderIndex={index}
          onPress={() => router.push(`/${locale}/cars/${item.slug}` as `/`)}
        />
      </View>
    ),
    [locale, router],
  );

  const list = query.data ?? [];
  const showGrid = !!user && !query.isLoading && !query.isError && list.length > 0;

  const header = (
    <View style={styles.headerBlock}>
      <PageHeader
        title={t('favorites.title')}
        subtitle={t('account.favorites')}
        eyebrow={t('brand')}
      />
      {!user ? (
        <Surface elevated>
          <AppText muted>{t('account.guest')}</AppText>
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        </Surface>
      ) : query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : list.length === 0 ? (
        <EmptyState
          message={t('favorites.empty')}
          actionLabel={t('nav.browse')}
          onAction={() => router.push(`/${locale}/cars` as `/`)}
        />
      ) : null}
    </View>
  );

  return (
    <View style={styles.screen}>
      <SeoHead
        title={t('favorites.title')}
        description={t('account.favorites')}
        path={`/${locale}/account/favorites`}
        locale={locale}
      />
      <SiteHeader />
      {showGrid ? (
        <FlatList
          key={`favorites-${numColumns}`}
          data={list}
          keyExtractor={(item) => String(item.id)}
          numColumns={numColumns}
          renderItem={renderItem}
          ListHeaderComponent={header}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrap : undefined}
          contentContainerStyle={[styles.listContent, isWide && styles.listWide]}
          windowSize={7}
          maxToRenderPerBatch={8}
          initialNumToRender={6}
          removeClippedSubviews
          style={styles.list}
        />
      ) : (
        <View style={[styles.listContent, isWide && styles.listWide]}>{header}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  list: { flex: 1 },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  listWide: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  headerBlock: { gap: spacing.lg, marginBottom: spacing.sm },
  columnWrap: { gap: spacing.lg },
  item: { flex: 1, minWidth: 150, maxWidth: 300 },
});
