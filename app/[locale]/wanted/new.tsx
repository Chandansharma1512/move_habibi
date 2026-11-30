import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { createWanted } from '@/src/api/wanted';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, spacing } from '@/src/theme/tokens';

export default function NewWantedScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [title, setTitle] = useState('');
  const [emirate, setEmirate] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      createWanted({
        title,
        emirate: emirate || undefined,
        price_max: priceMax ? Number(priceMax) : undefined,
        notes: notes || undefined,
      }),
    onSuccess: () => router.replace(`/${locale}/wanted` as `/`),
    onError: (err) =>
      setError(err instanceof ApiClientError ? err.message : t('common.error')),
  });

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

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('wanted.new')}</AppText>
        <AppText variant="caption">{t('wanted.rulesNote')}</AppText>
        <TextField label="Title" value={title} onChangeText={setTitle} />
        <TextField label={t('home.emirate')} value={emirate} onChangeText={setEmirate} />
        <TextField
          label={t('home.priceUpTo')}
          value={priceMax}
          onChangeText={setPriceMax}
          keyboardType="numeric"
        />
        <TextField label="Notes" value={notes} onChangeText={setNotes} multiline />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label={t('sell.continue')}
          loading={mutation.isPending}
          onPress={() => {
            setError(null);
            void mutation.mutateAsync();
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
});
