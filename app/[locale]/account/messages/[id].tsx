import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { ErrorState } from '@/src/components/ErrorState';
import { getConversation, markRead, sendMessage } from '@/src/api/chat';
import { colors, spacing } from '@/src/theme/tokens';

export default function ChatThreadScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [text, setText] = useState('');
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['chat', id],
    queryFn: async () => {
      const data = await getConversation(String(id));
      void markRead(String(id));
      return data;
    },
    enabled: !!id,
  });

  const send = useMutation({
    mutationFn: () => sendMessage(String(id), text),
    onSuccess: () => {
      setText('');
      void qc.invalidateQueries({ queryKey: ['chat', id] });
    },
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('nav.messages')}</AppText>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <View style={{ gap: spacing.sm }}>
            {(query.data?.messages as { id: string; body?: string; message?: string }[] | undefined)?.map(
              (m) => (
                <View key={m.id} style={styles.bubble}>
                  <AppText>{m.body || m.message || JSON.stringify(m)}</AppText>
                </View>
              ),
            ) ?? <AppText muted>{query.data?.last_message || '—'}</AppText>}
          </View>
        )}
        <TextField value={text} onChangeText={setText} placeholder="Message" />
        <Button
          label="Send"
          loading={send.isPending}
          disabled={!text.trim()}
          onPress={() => void send.mutateAsync()}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  bubble: {
    backgroundColor: colors.paper,
    padding: spacing.md,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
