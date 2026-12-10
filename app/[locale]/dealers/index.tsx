import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listDealers } from '@/src/api/dealers';
import { colors, radii, shadows, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function DealersScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [q, setQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');

  const query = useInfiniteQuery({
    queryKey: ['dealers', appliedQ],
    queryFn: ({ pageParam }) =>
      listDealers({
        page: pageParam as number,
        limit: 20,
        q: appliedQ || undefined,
      }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta?.hasNextPage ? (last.meta.page ?? 1) + 1 : undefined,
  });

  const dealers = query.data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <Screen>
      <PageHeader
        title={t('dealers.title')}
        subtitle={t('dealers.packagesPlaceholder')}
        eyebrow="Directory"
      />

      <Surface elevated>
        <TextField
          label={t('dealers.search')}
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => setAppliedQ(q.trim())}
          returnKeyType="search"
        />
        <Button label={t('home.search')} onPress={() => setAppliedQ(q.trim())} />
      </Surface>

      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : dealers.length === 0 ? (
        <EmptyState message={t('dealers.empty')} />
      ) : (
        <View style={styles.grid}>
          {dealers.map((d) => {
            const name =
              i18n.language === 'ar' && d.business_name_ar
                ? d.business_name_ar
                : d.business_name;
            return (
              <Pressable
                key={d.id}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                onPress={() =>
                  router.push(`/${locale}/dealers/${d.slug || d.id}` as `/`)
                }
              >
                {d.logo_url ? (
                  <Image source={{ uri: d.logo_url }} style={styles.logo} contentFit="contain" />
                ) : (
                  <View style={[styles.logo, styles.logoPlaceholder]}>
                    <AppText variant="title" style={{ color: colors.sand }}>
                      {(name || '?').slice(0, 1).toUpperCase()}
                    </AppText>
                  </View>
                )}
                <AppText variant="label" numberOfLines={2}>
                  {name}
                </AppText>
                <AppText variant="caption">
                  {[d.emirate, d.city, d.verified ? t('dealers.verified') : null]
                    .filter(Boolean)
                    .join(' · ')}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      )}

      {query.hasNextPage ? (
        <Button
          label={t('dealers.loadMore')}
          variant="secondary"
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  card: {
    width: '47%',
    minWidth: 150,
    maxWidth: 280,
    flexGrow: 1,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  cardPressed: { borderColor: colors.sand },
  logo: {
    width: 58,
    height: 58,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  logoPlaceholder: {
    backgroundColor: colors.inkSoft,
    borderColor: 'rgba(208,176,126,0.28)',
  },
});
