import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listDealers } from '@/src/api/dealers';
import { colors, radii, spacing } from '@/src/theme/tokens';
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
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('dealers.title')}</AppText>
        <TextField
          label={t('dealers.search')}
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => setAppliedQ(q.trim())}
          returnKeyType="search"
        />
        <Button
          label={t('home.search')}
          variant="secondary"
          onPress={() => setAppliedQ(q.trim())}
        />

        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : dealers.length === 0 ? (
          <EmptyState message={t('dealers.empty')} />
        ) : (
          dealers.map((d) => {
            const name =
              i18n.language === 'ar' && d.business_name_ar
                ? d.business_name_ar
                : d.business_name;
            return (
              <Pressable
                key={d.id}
                style={styles.row}
                onPress={() =>
                  router.push(`/${locale}/dealers/${d.slug || d.id}` as `/`)
                }
              >
                {d.logo_url ? (
                  <Image source={{ uri: d.logo_url }} style={styles.logo} contentFit="contain" />
                ) : (
                  <View style={[styles.logo, styles.logoPlaceholder]} />
                )}
                <View style={styles.meta}>
                  <AppText variant="label">{name}</AppText>
                  <AppText variant="caption">
                    {[
                      d.emirate,
                      d.city,
                      d.verified ? t('dealers.verified') : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </AppText>
                </View>
              </Pressable>
            );
          })
        )}

        {query.hasNextPage ? (
          <Button
            label={t('dealers.loadMore')}
            variant="secondary"
            loading={query.isFetchingNextPage}
            onPress={() => void query.fetchNextPage()}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: radii.sm,
    backgroundColor: colors.paper,
  },
  logoPlaceholder: { backgroundColor: colors.line },
  meta: { flex: 1, gap: 4 },
});
