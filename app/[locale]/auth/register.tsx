import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { Surface } from '@/src/components/layout/Surface';
import { SegmentedControl } from '@/src/components/layout/SegmentedControl';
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
    <Screen narrow contentStyle={styles.content}>
      <View style={styles.heroBand}>
        <LinearGradient
          colors={[colors.ink, colors.inkSoft]}
          style={StyleSheet.absoluteFill}
        />
        <AppText variant="overline" style={{ color: colors.sand }}>
          {t('brand').toUpperCase()}
        </AppText>
        <AppText variant="headline" style={{ color: colors.paper }}>
          {t('auth.registerTitle')}
        </AppText>
      </View>

      <Surface elevated>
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
          hint="Min 8 characters"
        />
        <TextField label={t('auth.phone')} value={phone} onChangeText={setPhone} />
        <AppText variant="overline" style={{ color: colors.sandDeep }}>
          {t('auth.role')}
        </AppText>
        <SegmentedControl
          value={role}
          onChange={setRole}
          options={[
            { value: 'buyer', label: t('auth.buyer') },
            { value: 'seller', label: t('auth.seller') },
            { value: 'dealer', label: t('auth.dealer') },
          ]}
        />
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
          <AppText style={{ color: colors.sandDeep, textAlign: 'center' }}>
            {t('auth.haveAccount')} {t('nav.login')}
          </AppText>
        </Link>
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg },
  heroBand: {
    borderRadius: 8,
    overflow: 'hidden',
    padding: spacing.xl,
    gap: spacing.sm,
    minHeight: 130,
    justifyContent: 'flex-end',
  },
});
