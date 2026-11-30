import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { Surface } from '@/src/components/layout/Surface';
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
    <Screen narrow contentStyle={styles.content}>
      <View style={styles.heroBand}>
        <LinearGradient
          colors={[colors.inkSoft, colors.tealInk]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <AppText variant="overline" style={{ color: colors.sand }}>
          {t('brand').toUpperCase()}
        </AppText>
        <AppText variant="headline" style={{ color: colors.paper }}>
          {t('auth.loginTitle')}
        </AppText>
      </View>

      <Surface elevated>
        <TextField
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <TextField
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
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
          <AppText style={{ color: colors.sandDeep, textAlign: 'center' }}>
            {t('auth.noAccount')} {t('nav.register')}
          </AppText>
        </Link>
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingTop: spacing.md },
  heroBand: {
    borderRadius: 8,
    overflow: 'hidden',
    padding: spacing.xl,
    gap: spacing.sm,
    minHeight: 140,
    justifyContent: 'flex-end',
  },
});
