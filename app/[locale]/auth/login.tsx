import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, spacing } from '@/src/theme/tokens';

export default function LoginScreen() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('auth.loginTitle')}</AppText>
        <TextField
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label={t('auth.submitLogin')}
          loading={loading}
          onPress={() => {
            void (async () => {
              setLoading(true);
              setError(null);
              try {
                await login({ email, password });
                router.replace(`/${locale}/account` as `/`);
              } catch (err) {
                setError(
                  err instanceof ApiClientError ? err.message : t('common.error'),
                );
              } finally {
                setLoading(false);
              }
            })();
          }}
        />
        <Link href={`/${locale}/auth/register` as `/`}>
          <AppText style={{ color: colors.sandDeep }}>
            {t('auth.noAccount')} {t('nav.register')}
          </AppText>
        </Link>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, gap: spacing.md, maxWidth: 480 },
});
