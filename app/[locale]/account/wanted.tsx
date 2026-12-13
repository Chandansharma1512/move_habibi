import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { deleteWanted, listMyWanted, updateWanted } from '@/src/api/wanted';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import { ApiClientError, type Locale } from '@/src/types/api';

export default function MyWantedScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const query = useQuery({
    queryKey: ['wanted', 'mine'],
    queryFn: listMyWanted,
    enabled: !!user,
    retry: 1,
  });

  const close = useMutation({
    mutationFn: (id: string) => updateWanted(id, { status: 'closed' }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['wanted', 'mine'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteWanted(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['wanted', 'mine'] }),
  });

  const actionError =
    close.error || remove.error
      ? close.error instanceof ApiClientError
        ? close.error.message
        : remove.error instanceof ApiClientError
          ? remove.error.message
          : t('common.error')
      : null;

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <View style={styles.headerRow}>
          <AppText variant="title">{t('account.wanted')}</AppText>
          {user ? (
            <Button
              label={t('wanted.new')}
              variant="secondary"
              style={styles.compactBtn}
              onPress={() => router.push(`/${locale}/wanted/new` as `/`)}
            />
          ) : null}
        </View>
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
            message={t('wanted.empty')}
            actionLabel={t('wanted.new')}
            onAction={() => router.push(`/${locale}/wanted/new` as `/`)}
          />
        ) : (
          query.data!.map((w) => (
            <View key={w.id} style={styles.row}>
              <AppText variant="label">{w.title || w.id}</AppText>
              <AppText variant="caption">
                {[
                  w.emirate,
                  w.year_min || w.year_max
                    ? `${w.year_min ?? '—'}–${w.year_max ?? '—'}`
                    : null,
                  w.price_max != null
                    ? `${t('home.priceUpTo')} ${formatAed(w.price_max, locale)}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </AppText>
              <AppText variant="caption" style={styles.status}>
                {w.status || '—'}
              </AppText>
              {w.notes ? <AppText muted>{w.notes}</AppText> : null}
              <View style={styles.actions}>
                {w.status !== 'closed' ? (
                  <Pressable
                    onPress={() => void close.mutateAsync(w.id)}
                    disabled={close.isPending}
                  >
                    <AppText variant="caption" style={{ color: colors.tealInk }}>
                      {t('account.closeWanted')}
                    </AppText>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => void remove.mutateAsync(w.id)}
                  disabled={remove.isPending}
                >
                  <AppText variant="caption" style={{ color: colors.danger }}>
                    {t('account.deleteWanted')}
                  </AppText>
                </Pressable>
              </View>
            </View>
          ))
        )}
        {actionError ? (
          <AppText style={{ color: colors.danger }}>{actionError}</AppText>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  compactBtn: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 14 },
  row: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: 6,
  },
  status: {
    color: colors.tealInk,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.xs,
  },
});
