import React, { useState } from 'react';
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
import { PageHeader } from '@/src/components/layout/PageHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import {
  completeVehiclePayment,
  listMyVehicles,
  renewVehicle,
} from '@/src/api/vehicles';
import { extractPaymentId } from '@/src/api/paymentId';
import { listMyPayments } from '@/src/api/payments';
import { setSellDraftId } from '@/src/features/sell/draftStore';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed, vehicleTitle } from '@/src/utils/format';
import { colors, radii, shadows, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import { ApiClientError, type Locale } from '@/src/types/api';

/** Values sent to API status filters (must match live enum). */
const STATUS_FILTERS = [
  '',
  'draft',
  'pending_approval',
  'pending_payment',
  'active',
  'rejected',
  'expired',
] as const;

function isEditableStatus(status: string) {
  return ['draft', 'pending_approval', 'pending', 'rejected'].includes(status);
}

function isRenewableStatus(status: string) {
  return ['expired', 'active'].includes(status);
}

export default function MyListingsScreen() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const [status, setStatus] = useState<string>('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionOk, setActionOk] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['my-vehicles', status || 'all'],
    queryFn: () =>
      listMyVehicles({
        limit: 50,
        status: status || undefined,
      }),
    enabled: !!user,
    retry: 1,
  });

  const renew = useMutation({
    mutationFn: async (id: string) => {
      const result = await renewVehicle(id);
      const paymentId = extractPaymentId(result);
      if (!paymentId) {
        throw new ApiClientError(t('listings.paymentMissing'), 400, null, 'payment_missing');
      }
      await completeVehiclePayment(String(paymentId));
      return result;
    },
    onSuccess: async () => {
      setActionOk(t('listings.renewPaidOk'));
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['my-vehicles'] });
    },
    onError: (err) => {
      setActionOk(null);
      setActionError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  const completePay = useMutation({
    mutationFn: async (vehicleId: string) => {
      const payments = await listMyPayments();
      const pending = (payments ?? []).find(
        (p) =>
          p.vehicle_id === vehicleId &&
          String(p.status || '').toLowerCase() === 'pending',
      );
      if (!pending?.id) {
        // Renew again to mint a fresh pending payment if history lookup fails.
        const result = await renewVehicle(vehicleId);
        const paymentId = extractPaymentId(result);
        if (!paymentId) {
          throw new ApiClientError(
            t('listings.paymentMissing'),
            400,
            null,
            'payment_missing',
          );
        }
        await completeVehiclePayment(String(paymentId));
        return;
      }
      await completeVehiclePayment(String(pending.id));
    },
    onSuccess: async () => {
      setActionOk(t('listings.payOk'));
      setActionError(null);
      await qc.invalidateQueries({ queryKey: ['my-vehicles'] });
    },
    onError: (err) => {
      setActionOk(null);
      setActionError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  const resumeEdit = async (id: string) => {
    await setSellDraftId(id);
    router.push(`/${locale}/sell/details?id=${encodeURIComponent(id)}` as `/`);
  };

  const statusLabel = (s: string) => {
    if (!s) return t('listings.filterAll');
    const normalized = s === 'pending' ? 'pending_approval' : s;
    const key = `listings.status_${normalized}` as const;
    const translated = t(key);
    return translated === key ? s : translated;
  };

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <PageHeader
          title={t('account.listings')}
          eyebrow={t('brand')}
          trailing={
            user ? (
              <Button
                label={t('nav.sell')}
                onPress={() => {
                  void setSellDraftId(null).then(() =>
                    router.push(`/${locale}/sell/details` as `/`),
                  );
                }}
                style={{ minHeight: 40, paddingVertical: 8 }}
              />
            ) : null
          }
        />

        {!user ? (
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chips}>
                {STATUS_FILTERS.map((s) => {
                  const active = status === s;
                  return (
                    <Pressable
                      key={s || 'all'}
                      onPress={() => setStatus(s)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <AppText
                        variant="caption"
                        style={{ color: active ? colors.paper : colors.ink }}
                      >
                        {statusLabel(s)}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {actionError ? (
              <AppText style={{ color: colors.danger }}>{actionError}</AppText>
            ) : null}
            {actionOk ? (
              <AppText style={{ color: colors.success }}>{actionOk}</AppText>
            ) : null}

            {query.isLoading ? (
              <ActivityIndicator color={colors.tealInk} />
            ) : query.isError ? (
              <ErrorState error={query.error} onRetry={() => void query.refetch()} />
            ) : (query.data?.data?.length ?? 0) === 0 ? (
              <EmptyState
                message={t('listings.empty')}
                actionLabel={t('nav.sell')}
                onAction={() => router.push(`/${locale}/sell/details` as `/`)}
              />
            ) : (
              query.data!.data.map((v) => {
                const st = (v.status || 'draft').toLowerCase();
                const canEdit = isEditableStatus(st);
                const canRenew = isRenewableStatus(st);
                const needsPay = st === 'pending_payment';
                const canPreview =
                  st === 'draft' || st === 'pending_approval' || st === 'pending';
                return (
                  <View key={v.id} style={styles.row}>
                    <Pressable
                      onPress={() => {
                        if (v.slug && st === 'active') {
                          router.push(`/${locale}/cars/${v.slug}` as `/`);
                        } else if (canEdit) {
                          void resumeEdit(v.id);
                        }
                      }}
                    >
                      <AppText variant="label">
                        {vehicleTitle(v, i18n.language === 'ar' ? 'ar' : 'en')}
                      </AppText>
                      <AppText variant="caption">
                        {formatAed(v.price_aed, locale)} · {statusLabel(st)}
                        {v.listing_type === 'dealer' ? ` · ${t('browse.dealer')}` : ''}
                      </AppText>
                    </Pressable>
                    <View style={styles.actions}>
                      {canEdit ? (
                        <Button
                          label={t('listings.edit')}
                          variant="secondary"
                          onPress={() => void resumeEdit(v.id)}
                          style={styles.actionBtn}
                        />
                      ) : null}
                      {canPreview ? (
                        <Button
                          label={t('sell.preview')}
                          variant="ghost"
                          onPress={() => {
                            void setSellDraftId(v.id).then(() =>
                              router.push(`/${locale}/sell/preview` as `/`),
                            );
                          }}
                          style={styles.actionBtn}
                        />
                      ) : null}
                      {v.slug && st === 'active' ? (
                        <Button
                          label={t('listings.viewPublic')}
                          variant="ghost"
                          onPress={() =>
                            router.push(`/${locale}/cars/${v.slug}` as `/`)
                          }
                          style={styles.actionBtn}
                        />
                      ) : null}
                      {needsPay ? (
                        <Button
                          label={t('listings.completePayment')}
                          loading={completePay.isPending}
                          onPress={() => {
                            setActionOk(null);
                            setActionError(null);
                            void completePay.mutateAsync(v.id);
                          }}
                          style={styles.actionBtn}
                        />
                      ) : null}
                      {canRenew ? (
                        <Button
                          label={t('listings.renew')}
                          variant="secondary"
                          loading={renew.isPending}
                          onPress={() => {
                            setActionOk(null);
                            setActionError(null);
                            void renew.mutateAsync(v.id);
                          }}
                          style={styles.actionBtn}
                        />
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm, paddingBottom: spacing.xs },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  },
  chipActive: {
    backgroundColor: colors.tealInk,
    borderColor: colors.tealInk,
  },
  row: {
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.lift,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actionBtn: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12 },
});
