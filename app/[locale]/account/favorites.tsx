import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { VehicleTile } from '@/src/components/VehicleTile';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listFavorites } from '@/src/api/favorites';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({
    queryKey: ['favorites'],
    queryFn: listFavorites,
    enabled: !!user,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('favorites.title')}</AppText>
        <AppText muted>{t('account.favorites')}</AppText>
        {!user ? (
          <>
            <AppText muted>{t('account.guest')}</AppText>
            <Button
              label={t('nav.login')}
              onPress={() => router.push(`/${locale}/auth/login` as `/`)}
            />
          </>
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (query.data?.length ?? 0) === 0 ? (
          <EmptyState
            message={t('favorites.empty')}
            actionLabel={t('nav.browse')}
            onAction={() => router.push(`/${locale}/cars` as `/`)}
          />
        ) : (
          <View style={styles.grid}>
            {query.data!.map((v) => (
              <View key={v.id} style={styles.item}>
                <VehicleTile
                  vehicle={v}
                  onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  item: { width: '47%', minWidth: 150 },
});
