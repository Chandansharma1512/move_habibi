import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listAdminContactMessages } from '@/src/api/admin';
import { useAuth } from '@/src/providers/AuthProvider';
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

export default function AdminContactScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({
    queryKey: ['admin', 'contact'],
    queryFn: () => listAdminContactMessages({ limit: 50 }),
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const rows = query.data?.data ?? [];

  return (
    <AdminShell title={t('admin.contactTitle')}>
      <AppText muted>{t('admin.contactHint')}</AppText>
      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState message={t('admin.contactEmpty')} />
      ) : (
        rows.map((m) => (
          <View key={m.id} style={styles.row}>
            <AppText variant="label">{m.subject || t('admin.noSubject')}</AppText>
            <AppText variant="caption">
              {[m.name, m.email, m.phone].filter(Boolean).join(' · ')}
            </AppText>
            <AppText>{m.message || '—'}</AppText>
            <AppText variant="caption">{formatWhen(m.created_at, locale)}</AppText>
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
    gap: spacing.sm,
  },
});
