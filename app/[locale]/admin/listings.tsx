import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { SelectField } from '@/src/components/ui/SelectField';
import { TextField } from '@/src/components/ui/TextField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import {
  approveListing,
  listAdminListings,
  rejectListing,
} from '@/src/api/admin';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed, vehicleTitle } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { ApiClientError, type Locale } from '@/src/types/api';

export default function AdminListingsScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [status, setStatus] = useState('pending_approval');
  const [listingType, setListingType] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const canModerate = (listingStatus?: string | null) => {
    const st = String(listingStatus || '').toLowerCase();
    return (
      st === 'pending_approval' ||
      st === 'pending' ||
      st === 'draft' ||
      st === 'pending_payment'
    );
  };

  const query = useQuery({
    queryKey: ['admin', 'listings', status, listingType],
    queryFn: () =>
      listAdminListings({
        status: status || undefined,
        listing_type: listingType || undefined,
        limit: 50,
      }),
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const approve = useMutation({
    mutationFn: (id: string) => approveListing(id),
    onSuccess: async () => {
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['admin', 'listings'] });
      await qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    },
  });

  const reject = useMutation({
    mutationFn: ({ id, reason: r }: { id: string; reason?: string }) =>
      rejectListing(id, r),
    onSuccess: async () => {
      setRejectId(null);
      setReason('');
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['admin', 'listings'] });
      await qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    },
  });

  const rows = query.data?.data ?? [];

  return (
    <AdminShell title={t('admin.listingsTitle')}>
      <View style={styles.filters}>
        <SelectField
          label={t('admin.statusFilter')}
          value={status}
          clearable
          clearLabel={t('listings.filterAll')}
          options={[
            {
              value: 'pending_approval',
              label: t('listings.status_pending_approval'),
            },
            {
              value: 'pending_payment',
              label: t('listings.status_pending_payment'),
            },
            { value: 'active', label: t('listings.status_active') },
            { value: 'rejected', label: t('listings.status_rejected') },
            { value: 'expired', label: t('listings.status_expired') },
            { value: 'draft', label: t('listings.status_draft') },
          ]}
          onChange={setStatus}
        />
        <SelectField
          label={t('sell.listingType')}
          value={listingType}
          clearable
          clearLabel={t('listings.filterAll')}
          options={[
            { value: 'private', label: t('browse.private') },
            { value: 'dealer', label: t('browse.dealer') },
          ]}
          onChange={setListingType}
        />
      </View>

      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState message={t('admin.listingsEmpty')} />
      ) : (
        rows.map((v) => (
          <View key={v.id} style={styles.row}>
            <AppText variant="label">{vehicleTitle(v, locale)}</AppText>
            <AppText variant="caption">
              {formatAed(v.price_aed, locale)} · {v.status} · {v.listing_type}
            </AppText>
            <View style={styles.actions}>
              {v.slug ? (
                <Button
                  label={t('listings.viewPublic')}
                  variant="ghost"
                  style={styles.compact}
                  onPress={() => router.push(`/${locale}/cars/${v.slug}` as `/`)}
                />
              ) : null}
              {canModerate(v.status) ? (
                <Button
                  label={t('admin.approve')}
                  style={styles.compact}
                  loading={approve.isPending}
                  onPress={() => void approve.mutateAsync(v.id)}
                />
              ) : null}
              {v.status !== 'rejected' ? (
                <Button
                  label={t('admin.reject')}
                  variant="danger"
                  style={styles.compact}
                  onPress={() => setRejectId(v.id)}
                />
              ) : null}
            </View>
            {rejectId === v.id ? (
              <View style={styles.rejectBox}>
                <TextField
                  label={t('admin.rejectReason')}
                  value={reason}
                  onChangeText={setReason}
                />
                <Button
                  label={t('admin.confirmReject')}
                  variant="danger"
                  loading={reject.isPending}
                  onPress={() =>
                    void reject.mutateAsync({
                      id: v.id,
                      reason: reason.trim() || undefined,
                    })
                  }
                />
              </View>
            ) : null}
          </View>
        ))
      )}
      {actionError ? (
        <AppText style={{ color: colors.danger }}>{actionError}</AppText>
      ) : null}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  filters: { gap: spacing.md },
  row: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  compact: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12 },
  rejectBox: { gap: spacing.sm, marginTop: spacing.xs },
});
