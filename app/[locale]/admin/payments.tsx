import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listAdminPayments } from '@/src/api/admin';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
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

export default function AdminPaymentsScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({
    queryKey: ['admin', 'payments'],
    queryFn: () => listAdminPayments({ limit: 50 }),
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const rows = query.data?.data ?? [];

  return (
    <AdminShell title={t('admin.paymentsTitle')}>
      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState message={t('admin.paymentsEmpty')} />
      ) : (
        rows.map((p) => (
          <View key={p.id} style={styles.row}>
            <View style={styles.top}>
              <AppText variant="label">{formatAed(p.amount_aed, locale)}</AppText>
              <AppText variant="caption" style={styles.status}>
                {p.status || '—'}
              </AppText>
            </View>
            <AppText variant="caption">
              {p.purpose || t('account.paymentGeneric')}
            </AppText>
            <AppText variant="caption">{formatWhen(p.created_at, locale)}</AppText>
            {p.user_id ? (
              <AppText variant="caption" muted>
                {t('admin.userId')}: {p.user_id}
              </AppText>
            ) : null}
          </View>
        ))
      )}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: 4,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  status: {
    color: colors.tealInk,
    textTransform: 'uppercase',
  },
});
