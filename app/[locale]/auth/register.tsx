import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, spacing } from '@/src/theme/tokens';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller' | 'dealer'>('seller');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('auth.registerTitle')}</AppText>
        <TextField label={t('auth.firstName')} value={firstName} onChangeText={setFirstName} />
        <TextField label={t('auth.lastName')} value={lastName} onChangeText={setLastName} />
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
        <TextField label={t('auth.phone')} value={phone} onChangeText={setPhone} />
        <AppText variant="label">{t('auth.role')}</AppText>
        <View style={styles.roles}>
          {(['buyer', 'seller', 'dealer'] as const).map((r) => (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={[styles.role, role === r && styles.roleActive]}
            >
              <AppText
                variant="label"
                style={{ color: role === r ? colors.paper : colors.ink }}
              >
                {t(`auth.${r}`)}
              </AppText>
            </Pressable>
          ))}
        </View>
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label={t('auth.submitRegister')}
          loading={loading}
          onPress={() => {
            void (async () => {
              setLoading(true);
              setError(null);
              try {
                await register({
                  email,
                  password,
                  first_name: firstName,
                  last_name: lastName,
                  phone: phone || undefined,
                  role,
                  preferred_locale: locale,
                });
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
        <Link href={`/${locale}/auth/login` as `/`}>
          <AppText style={{ color: colors.sandDeep }}>
            {t('auth.haveAccount')} {t('nav.login')}
          </AppText>
        </Link>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, gap: spacing.md, maxWidth: 480 },
  roles: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  role: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
  },
  roleActive: {
    backgroundColor: colors.tealInk,
    borderColor: colors.tealInk,
  },
});
