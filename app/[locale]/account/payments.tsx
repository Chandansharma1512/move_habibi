import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listMyPayments } from '@/src/api/payments';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import type { Locale } from '@/src/types/api';

function formatWhen(value?: string, locale: Locale = 'en') {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export default function PaymentsScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const query = useQuery({
    queryKey: ['payments', 'mine'],
    queryFn: listMyPayments,
    enabled: !!user,
    retry: 1,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <AppText variant="title">{t('account.payments')}</AppText>
        <AppText muted>{t('account.paymentsHint')}</AppText>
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
            message={t('account.paymentsEmpty')}
            actionLabel={t('nav.sell')}
            onAction={() => router.push(`/${locale}/sell/details` as `/`)}
          />
        ) : (
          query.data!.map((p) => (
            <View key={p.id} style={styles.row}>
              <View style={styles.rowTop}>
                <AppText variant="label">
                  {formatAed(p.amount_aed, locale)}
                </AppText>
                <AppText variant="caption" style={styles.badge}>
                  {p.status || '—'}
                </AppText>
              </View>
              <AppText variant="caption">
                {p.purpose || t('account.paymentGeneric')}
              </AppText>
              <AppText variant="caption" muted>
                {formatWhen(p.created_at, locale)}
              </AppText>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  row: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: 4,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    color: colors.tealInk,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
