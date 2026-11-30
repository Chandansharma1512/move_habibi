import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { SelectField } from '@/src/components/ui/SelectField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listAdminUsers, setUserActive } from '@/src/api/admin';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { ApiClientError } from '@/src/types/api';

export default function AdminUsersScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'users', role, q],
    queryFn: () =>
      listAdminUsers({
        role: role || undefined,
        q: q.trim() || undefined,
        limit: 50,
      }),
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const toggle = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      setUserActive(id, is_active),
    onSuccess: async () => {
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    },
  });

  const rows = query.data?.data ?? [];

  return (
    <AdminShell title={t('admin.usersTitle')}>
      <View style={styles.filters}>
        <TextField
          label={t('admin.searchUsers')}
          value={q}
          onChangeText={setQ}
          placeholder={t('admin.searchUsersPlaceholder')}
        />
        <SelectField
          label={t('auth.role')}
          value={role}
          clearable
          clearLabel={t('listings.filterAll')}
          options={[
            { value: 'buyer', label: t('auth.buyer') },
            { value: 'seller', label: t('auth.seller') },
            { value: 'dealer', label: t('auth.dealer') },
            { value: 'admin', label: t('admin.roleAdmin') },
          ]}
          onChange={setRole}
        />
      </View>

      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState message={t('admin.usersEmpty')} />
      ) : (
        rows.map((u) => (
          <View key={u.id} style={styles.row}>
            <View style={{ flex: 1, gap: 4 }}>
              <AppText variant="label">
                {u.first_name} {u.last_name}
              </AppText>
              <AppText variant="caption">{u.email}</AppText>
              <AppText variant="caption">
                {u.role}
                {u.is_active === false ? ` · ${t('admin.inactive')}` : ''}
              </AppText>
            </View>
            <Button
              label={
                u.is_active === false
                  ? t('admin.activate')
                  : t('admin.deactivate')
              }
              variant={u.is_active === false ? 'primary' : 'danger'}
              style={styles.compact}
              loading={toggle.isPending}
              onPress={() =>
                void toggle.mutateAsync({
                  id: u.id,
                  is_active: u.is_active === false,
                })
              }
            />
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
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
  },
  compact: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12 },
});
