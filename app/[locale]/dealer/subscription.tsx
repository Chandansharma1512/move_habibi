import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { getMySubscription } from '@/src/api/dealers';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import type { Locale } from '@/src/types/api';

function summarizeSubscription(data: unknown): string {
  if (data == null) return '';
  if (typeof data === 'string') return data;
  if (typeof data !== 'object') return String(data);
  const obj = data as Record<string, unknown>;
  const parts: string[] = [];
  if (obj.status != null) parts.push(`status: ${String(obj.status)}`);
  if (obj.package_name != null) parts.push(String(obj.package_name));
  else if (obj.name != null) parts.push(String(obj.name));
  if (obj.expires_at != null) parts.push(`expires: ${String(obj.expires_at)}`);
  if (parts.length) return parts.join(' · ');
  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
}

export default function DealerSubscriptionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const query = useQuery({
    queryKey: ['dealer-subscription'],
    queryFn: getMySubscription,
    enabled: !!user,
    retry: 1,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <AppText variant="title">{t('dealers.subscriptionTitle')}</AppText>
        <AppText muted>{t('dealers.entitlementPlaceholder')}</AppText>

        {!user ? (
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <>
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
            <Button
              label={t('account.packages')}
              onPress={() => router.push(`/${locale}/dealer/packages` as `/`)}
            />
          </>
        ) : query.data ? (
          <View style={styles.card}>
            <AppText variant="label">{t('dealers.subscriptionActive')}</AppText>
            <AppText variant="caption">
              {summarizeSubscription(query.data)}
            </AppText>
            <Button
              label={t('nav.sell')}
              onPress={() => router.push(`/${locale}/sell/details` as `/`)}
            />
          </View>
        ) : (
          <View style={styles.gate}>
            <AppText muted>{t('dealers.noSubscription')}</AppText>
            <Button
              label={t('account.packages')}
              onPress={() => router.push(`/${locale}/dealer/packages` as `/`)}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  gate: { gap: spacing.sm },
});
