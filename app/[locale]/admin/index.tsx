import React from 'react';
import { ActivityIndicator, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { expireDueListings, getAdminDashboard } from '@/src/api/admin';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { ApiClientError } from '@/src/types/api';

const STAT_KEYS = [
  'users_total',
  'users_active',
  'listings_total',
  'listings_pending',
  'listings_active',
  'dealers_total',
  'dealers_unverified',
  'payments_total',
  'payments_completed',
  'reports_open',
  'contact_unread',
] as const;

export default function AdminDashboardScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const cols = width >= 900 ? 3 : width >= 600 ? 2 : 1;

  const query = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: getAdminDashboard,
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const [expireMsg, setExpireMsg] = React.useState<string | null>(null);
  const [expireErr, setExpireErr] = React.useState<string | null>(null);
  const [expiring, setExpiring] = React.useState(false);

  const runExpire = async () => {
    setExpireMsg(null);
    setExpireErr(null);
    setExpiring(true);
    try {
      const result = await expireDueListings();
      const count =
        result && typeof result === 'object' && 'expired' in result
          ? Number(result.expired)
          : undefined;
      setExpireMsg(
        count != null && !Number.isNaN(count)
          ? t('admin.expireDoneCount', { count })
          : t('admin.expireDone'),
      );
      await query.refetch();
    } catch (err) {
      setExpireErr(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    } finally {
      setExpiring(false);
    }
  };

  const stats = query.data;
  const entries = stats
    ? STAT_KEYS.filter((k) => stats[k] != null).map((k) => [k, stats[k]] as const)
    : [];
  const fallbackEntries =
    stats && entries.length === 0
      ? Object.entries(stats).filter(
          ([, v]) => typeof v === 'number' || typeof v === 'string',
        )
      : entries;

  return (
    <AdminShell title={t('admin.dashboardTitle')}>
      <AppText muted>{t('admin.dashboardHint')}</AppText>

      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <View style={styles.grid}>
          {fallbackEntries.map(([key, value]) => (
            <View
              key={key}
              style={[
                styles.card,
                { flexBasis: cols === 1 ? '100%' : cols === 2 ? '47%' : '31%' },
              ]}
            >
              <AppText variant="caption" style={styles.statKey}>
                {t(`admin.stats.${key}`, { defaultValue: key.replace(/_/g, ' ') })}
              </AppText>
              <AppText variant="headline">{String(value)}</AppText>
            </View>
          ))}
          {fallbackEntries.length === 0 ? (
            <AppText muted>{t('admin.dashboardEmpty')}</AppText>
          ) : null}
        </View>
      )}

      <View style={styles.actions}>
        <AppText variant="label">{t('admin.expireTitle')}</AppText>
        <AppText muted>{t('admin.expireHint')}</AppText>
        <Button
          label={t('admin.expireRun')}
          variant="secondary"
          loading={expiring}
          onPress={() => void runExpire()}
        />
        {expireMsg ? (
          <AppText style={{ color: colors.success }}>{expireMsg}</AppText>
        ) : null}
        {expireErr ? (
          <AppText style={{ color: colors.danger }}>{expireErr}</AppText>
        ) : null}
      </View>
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.xs,
    minWidth: 140,
    flexGrow: 1,
  },
  statKey: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: colors.tealInk,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
  },
});
