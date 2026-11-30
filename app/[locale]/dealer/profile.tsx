import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { ErrorState } from '@/src/components/ErrorState';
import {
  createMyDealerProfile,
  getMyDealerProfile,
  updateMyDealerProfile,
} from '@/src/api/dealers';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, spacing } from '@/src/theme/tokens';

export default function DealerProfileEditScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const profile = useQuery({
    queryKey: ['dealer-me'],
    queryFn: getMyDealerProfile,
    enabled: !!user,
    retry: false,
  });

  const [businessName, setBusinessName] = useState('');
  const [emirate, setEmirate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile.data) {
      setBusinessName(profile.data.business_name);
      setEmirate(profile.data.emirate ?? '');
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: async () => {
      const body = { business_name: businessName, emirate };
      if (profile.data) return updateMyDealerProfile(body);
      return createMyDealerProfile(body);
    },
    onError: (err) =>
      setError(err instanceof ApiClientError ? err.message : t('common.error')),
    onSuccess: () => void profile.refetch(),
  });

  if (!user) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.content}>
          <Button label={t('nav.login')} onPress={() => router.push(`/${locale}/auth/login` as `/`)} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('account.dealerProfile')}</AppText>
        {profile.isError && !profile.data ? (
          <ErrorState error={profile.error} onRetry={() => void profile.refetch()} />
        ) : null}
        <TextField
          label="Business name"
          value={businessName}
          onChangeText={setBusinessName}
        />
        <TextField label={t('home.emirate')} value={emirate} onChangeText={setEmirate} />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label="Save"
          loading={save.isPending}
          onPress={() => {
            setError(null);
            void save.mutateAsync();
          }}
        />
        <Button
          label={t('account.packages')}
          variant="secondary"
          onPress={() => router.push(`/${locale}/dealer/packages` as `/`)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
});
