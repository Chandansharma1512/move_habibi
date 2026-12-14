import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { EmptyState } from '@/src/components/EmptyState';
import { ErrorState } from '@/src/components/ErrorState';
import { getConversation, markRead, sendMessage } from '@/src/api/chat';
import { useAuth } from '@/src/providers/AuthProvider';
import { vehicleTitle } from '@/src/utils/format';
import { nativeInset } from '@/src/utils/safeArea';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { ApiClientError, type ChatMessage, type Locale } from '@/src/types/api';

const POLL_MS = 5000;

function messageText(m: ChatMessage) {
  return (m.body || m.message || '').trim();
}

function isMine(m: ChatMessage, userId?: string) {
  if (typeof m.is_mine === 'boolean') return m.is_mine;
  if (!userId) return false;
  return m.sender_id === userId || m.user_id === userId;
}

function formatWhen(value?: string | null, locale: Locale = 'en') {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(d);
}

/**
 * Chat-only keyboard avoidance.
 * SiteHeader sits *outside* KAV, so offset is 0 (a hardcoded 64 over-padded and blanked the thread).
 * Expo edge-to-edge Android does not resize the window — set behavior on both platforms.
 * Do not restore global Screen KAV / softwareKeyboardLayoutMode here.
 */
const keyboardBehavior =
  Platform.OS === 'ios' || Platform.OS === 'android' ? 'padding' : undefined;

export default function ChatThreadScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const bottomInset = nativeInset(insets.bottom);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const { locale: localeParam, id } = useLocalSearchParams<{
    locale: string;
    id: string;
  }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [text, setText] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const query = useQuery({
    queryKey: ['chat', 'thread', id],
    queryFn: async () => {
      const data = await getConversation(String(id));
      try {
        await markRead(String(id));
        void qc.invalidateQueries({ queryKey: ['chat', 'list'] });
      } catch {
        /* mark-read is best-effort */
      }
      return data;
    },
    enabled: !!id && !!user,
    refetchInterval: user && id ? POLL_MS : false,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  const messages = useMemo(() => {
    const list = query.data?.messages ?? [];
    return [...list].sort((a, b) => {
      const at = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bt = b.created_at ? new Date(b.created_at).getTime() : 0;
      return at - bt;
    });
  }, [query.data?.messages]);

  const send = useMutation({
    mutationFn: () => sendMessage(String(id), text.trim()),
    onSuccess: async () => {
      setText('');
      setSendError(null);
      await qc.invalidateQueries({ queryKey: ['chat', 'thread', id] });
      await qc.invalidateQueries({ queryKey: ['chat', 'list'] });
    },
    onError: (err) => {
      setSendError(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    },
  });

  const title = query.data?.vehicle
    ? vehicleTitle(query.data.vehicle as never, locale)
    : t('chat.conversation');

  if (!user) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.content}>
          <AppText muted>{t('account.guest')}</AppText>
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        </View>
      </View>
    );
  }

  const composerPadBottom = spacing.md + (keyboardVisible ? 0 : bottomInset);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={keyboardBehavior}
        keyboardVerticalOffset={0}
        enabled={Platform.OS !== 'web'}
      >
        <View style={styles.threadHeader}>
          <Pressable onPress={() => router.push(`/${locale}/messages` as `/`)}>
            <AppText variant="caption" style={{ color: colors.tealInk }}>
              {locale === 'ar' ? '→ ' : '← '}
              {t('chat.backToList')}
            </AppText>
          </Pressable>
          <AppText variant="title">{title}</AppText>
          {query.data?.vehicle?.slug ? (
            <Pressable
              onPress={() =>
                router.push(
                  `/${locale}/cars/${query.data!.vehicle!.slug}` as `/`,
                )
              }
            >
              <AppText variant="caption" style={{ color: colors.tealInk }}>
                {t('chat.viewListing')}
              </AppText>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          {query.isLoading ? (
            <ActivityIndicator color={colors.tealInk} />
          ) : query.isError ? (
            <ErrorState
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : messages.length === 0 ? (
            <EmptyState message={t('chat.threadEmpty')} />
          ) : (
            messages.map((m) => {
              const mine = isMine(m, user.id);
              return (
                <View
                  key={m.id}
                  style={[styles.bubble, mine ? styles.mine : styles.theirs]}
                >
                  <AppText style={{ color: mine ? colors.paper : colors.ink }}>
                    {messageText(m) || '—'}
                  </AppText>
                  {m.created_at ? (
                    <AppText
                      variant="caption"
                      style={{
                        color: mine ? 'rgba(247,250,251,0.7)' : colors.muted,
                        marginTop: 4,
                      }}
                    >
                      {formatWhen(m.created_at, locale)}
                    </AppText>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>

        <View style={[styles.composer, { paddingBottom: composerPadBottom }]}>
          <TextField
            value={text}
            onChangeText={setText}
            placeholder={t('chat.placeholder')}
          />
          <Button
            label={t('chat.send')}
            loading={send.isPending}
            disabled={!text.trim()}
            onPress={() => void send.mutateAsync()}
          />
          {sendError ? (
            <AppText style={{ color: colors.danger }}>{sendError}</AppText>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  threadHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    backgroundColor: colors.paper,
  },
  messages: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
  },
  bubble: {
    maxWidth: '82%',
    padding: spacing.md,
    borderRadius: radii.md,
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.tealInk,
  },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  composer: {
    padding: spacing.md,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.paper,
  },
});
