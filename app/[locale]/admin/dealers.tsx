import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { patchAdminDealer } from '@/src/api/admin';
import { listDealers } from '@/src/api/dealers';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { ApiClientError } from '@/src/types/api';

export default function AdminDealersScreen() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const isAr = i18n.language === 'ar';

  const query = useQuery({
    queryKey: ['admin', 'dealers', q],
    queryFn: () => listDealers({ q: q.trim() || undefined, limit: 50 }),
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const patch = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { is_verified?: boolean; is_featured?: boolean };
    }) => patchAdminDealer(id, body),
    onSuccess: async () => {
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['admin', 'dealers'] });
      await qc.invalidateQueries({ queryKey: ['dealers'] });
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    },
  });

  const rows = query.data?.data ?? [];

  return (
    <AdminShell title={t('admin.dealersTitle')}>
      <AppText muted>{t('admin.dealersHint')}</AppText>
      <TextField
        label={t('dealers.search')}
        value={q}
        onChangeText={setQ}
      />

      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState message={t('admin.dealersEmpty')} />
      ) : (
        rows.map((d) => {
          const name =
            isAr && d.business_name_ar ? d.business_name_ar : d.business_name;
          return (
            <View key={d.id} style={styles.row}>
              <AppText variant="label">{name}</AppText>
              <AppText variant="caption">
                {[d.emirate, d.city].filter(Boolean).join(' · ') || '—'}
              </AppText>
              <AppText variant="caption">
                {d.verified ? t('dealers.verified') : t('admin.unverified')}
                {d.featured ? ` · ${t('admin.featured')}` : ''}
              </AppText>
              <View style={styles.actions}>
                <Button
                  label={
                    d.verified ? t('admin.unverify') : t('admin.verify')
                  }
                  variant={d.verified ? 'secondary' : 'primary'}
                  style={styles.compact}
                  loading={patch.isPending}
                  onPress={() =>
                    void patch.mutateAsync({
                      id: d.id,
                      body: { is_verified: !d.verified },
                    })
                  }
                />
                <Button
                  label={
                    d.featured ? t('admin.unfeature') : t('admin.feature')
                  }
                  variant="secondary"
                  style={styles.compact}
                  loading={patch.isPending}
                  onPress={() =>
                    void patch.mutateAsync({
                      id: d.id,
                      body: { is_featured: !d.featured },
                    })
                  }
                />
              </View>
            </View>
          );
        })
      )}
      {actionError ? (
        <AppText style={{ color: colors.danger }}>{actionError}</AppText>
      ) : null}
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
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  compact: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12 },
});
