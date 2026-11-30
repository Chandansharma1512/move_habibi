import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AdminShell } from '@/src/components/admin/AdminShell';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { SelectField } from '@/src/components/ui/SelectField';
import { TextField } from '@/src/components/ui/TextField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listAdminReports, updateAdminReport } from '@/src/api/admin';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, radii, spacing } from '@/src/theme/tokens';
import {
  ApiClientError,
  type AdminReportStatus,
} from '@/src/types/api';

const STATUSES: AdminReportStatus[] = [
  'open',
  'reviewing',
  'resolved',
  'dismissed',
];

export default function AdminReportsScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<AdminReportStatus>('reviewing');
  const [notes, setNotes] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: () => listAdminReports({ limit: 50 }),
    enabled: user?.role === 'admin',
    retry: 1,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { status?: AdminReportStatus; admin_notes?: string };
    }) => updateAdminReport(id, body),
    onSuccess: async () => {
      setEditingId(null);
      setNotes('');
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['admin', 'reports'] });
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
    <AdminShell title={t('admin.reportsTitle')}>
      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState message={t('admin.reportsEmpty')} />
      ) : (
        rows.map((r) => (
          <View key={r.id} style={styles.row}>
            <AppText variant="label">{r.reason || r.id}</AppText>
            <AppText variant="caption">
              {t('admin.status')}: {r.status || '—'}
            </AppText>
            {r.details ? <AppText muted>{r.details}</AppText> : null}
            {r.admin_notes ? (
              <AppText variant="caption">
                {t('admin.notes')}: {r.admin_notes}
              </AppText>
            ) : null}
            <Button
              label={t('admin.updateReport')}
              variant="secondary"
              style={styles.compact}
              onPress={() => {
                setEditingId(r.id);
                setStatus(
                  (STATUSES.includes(r.status as AdminReportStatus)
                    ? r.status
                    : 'reviewing') as AdminReportStatus,
                );
                setNotes(r.admin_notes ?? '');
              }}
            />
            {editingId === r.id ? (
              <View style={styles.edit}>
                <SelectField
                  label={t('admin.status')}
                  value={status}
                  options={STATUSES.map((s) => ({
                    value: s,
                    label: t(`admin.reportStatus.${s}`),
                  }))}
                  onChange={(v) => setStatus(v as AdminReportStatus)}
                />
                <TextField
                  label={t('admin.notes')}
                  value={notes}
                  onChangeText={setNotes}
                />
                <Button
                  label={t('account.saveProfile')}
                  loading={update.isPending}
                  onPress={() =>
                    void update.mutateAsync({
                      id: r.id,
                      body: {
                        status,
                        admin_notes: notes.trim() || undefined,
                      },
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
  row: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
  },
  compact: { alignSelf: 'flex-start', minHeight: 40, paddingVertical: 8 },
  edit: { gap: spacing.sm, marginTop: spacing.xs },
});
