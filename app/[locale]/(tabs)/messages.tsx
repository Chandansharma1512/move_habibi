import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { listConversations } from '@/src/api/chat';
import { useAuth } from '@/src/providers/AuthProvider';
import { vehicleTitle } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import type { ChatConversation, Locale } from '@/src/types/api';

const POLL_MS = 8000;

function conversationTitle(c: ChatConversation, locale: Locale, fallback: string) {
  if (c.vehicle) return vehicleTitle(c.vehicle as never, locale);
  const other = c.other_user;
  if (other?.first_name || other?.last_name) {
    return [other.first_name, other.last_name].filter(Boolean).join(' ');
  }
  return c.last_message?.slice(0, 48) || fallback;
}

function formatWhen(value?: string, locale: Locale = 'en') {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export default function MessagesScreen() {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const query = useQuery({
    queryKey: ['chat', 'list'],
    queryFn: listConversations,
    enabled: !!user,
    refetchInterval: user ? POLL_MS : false,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  return (
    <Screen>
      <PageHeader
        title={t('chat.title')}
        subtitle={t('chat.listHint')}
        eyebrow={t('brand')}
      />

      {loading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : !user ? (
        <Surface elevated>
          <AppText muted>{t('account.guest')}</AppText>
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        </Surface>
      ) : query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (query.data?.length ?? 0) === 0 ? (
        <EmptyState
          message={t('chat.empty')}
          actionLabel={t('nav.browse')}
          onAction={() => router.push(`/${locale}/browse` as `/`)}
        />
      ) : (
        <View style={styles.list}>
          {query.data!.map((c) => {
            const unread = c.unread_count ?? 0;
            return (
              <Pressable
                key={c.id}
                style={[styles.row, unread > 0 && styles.rowUnread]}
                onPress={() =>
                  router.push(`/${locale}/account/messages/${c.id}` as `/`)
                }
              >
                <View style={styles.rowMain}>
                  <AppText variant="label" numberOfLines={1}>
                    {conversationTitle(c, locale, t('chat.conversation'))}
                  </AppText>
                  <AppText variant="caption" numberOfLines={2} muted>
                    {c.last_message || t('chat.noPreview')}
                  </AppText>
                </View>
                <View style={styles.meta}>
                  <AppText variant="caption">{formatWhen(c.updated_at, locale)}</AppText>
                  {unread > 0 ? (
                    <View style={styles.badge}>
                      <AppText variant="caption" style={styles.badgeText}>
                        {unread > 99 ? '99+' : String(unread)}
                      </AppText>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  rowUnread: {
    borderColor: colors.sand,
  },
  rowMain: { flex: 1, gap: 4 },
  meta: { alignItems: 'flex-end', gap: spacing.sm },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.tealInk,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { color: colors.paper, fontSize: 11 },
});
