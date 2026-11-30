import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { changePassword, updateMe } from '@/src/api/auth';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, spacing } from '@/src/theme/tokens';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { user, refreshMe } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        <AppText variant="title">{t('account.settings')}</AppText>
        <TextField label={t('auth.phone')} value={phone} onChangeText={setPhone} />
        <TextField label={t('sell.city')} value={city} onChangeText={setCity} />
        <Button
          label="Save profile"
          onPress={() => {
            void (async () => {
              setError(null);
              try {
                await updateMe({ phone, city } as never);
                await refreshMe();
                setMessage('Saved');
              } catch (err) {
                setError(err instanceof ApiClientError ? err.message : t('common.error'));
              }
            })();
          }}
        />
        <AppText variant="title" style={{ marginTop: spacing.lg }}>
          Password
        </AppText>
        <TextField
          label="Current"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
        />
        <TextField
          label="New"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
        />
        <Button
          label="Change password"
          variant="secondary"
          onPress={() => {
            void (async () => {
              setError(null);
              try {
                await changePassword({
                  current_password: currentPassword,
                  new_password: newPassword,
                });
                setMessage('Password updated');
                setCurrentPassword('');
                setNewPassword('');
              } catch (err) {
                setError(err instanceof ApiClientError ? err.message : t('common.error'));
              }
            })();
          }}
        />
        {message ? <AppText style={{ color: colors.success }}>{message}</AppText> : null}
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
});
