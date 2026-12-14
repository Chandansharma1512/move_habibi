import React, { useEffect, useState } from 'react';
import {
  I18nManager,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { SelectField } from '@/src/components/ui/SelectField';
import { TextField } from '@/src/components/ui/TextField';
import { changePassword, updateMe } from '@/src/api/auth';
import { useAuth } from '@/src/providers/AuthProvider';
import { emirateOptions, colors, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import { setStoredLocale } from '@/src/utils/localeStorage';
import { ApiClientError, type Locale } from '@/src/types/api';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { user, refreshMe } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const [firstName, setFirstName] = useState(user?.first_name ?? '');
  const [lastName, setLastName] = useState(user?.last_name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [emirate, setEmirate] = useState(user?.emirate ?? '');
  const [preferredLocale, setPreferredLocale] = useState<Locale>(
    user?.preferred_locale === 'ar' ? 'ar' : locale,
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.first_name ?? '');
    setLastName(user.last_name ?? '');
    setPhone(user.phone ?? '');
    setCity(user.city ?? '');
    setEmirate(user.emirate ?? '');
    setPreferredLocale(user.preferred_locale === 'ar' ? 'ar' : 'en');
  }, [user]);

  if (!user) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.content}>
          <AppText variant="title">{t('account.settings')}</AppText>
          <AppText muted>{t('account.guest')}</AppText>
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        </View>
      </View>
    );
  }

  const applyLocale = async (next: Locale) => {
    await setStoredLocale(next);
    await i18n.changeLanguage(next);
    const shouldRtl = next === 'ar';
    if (I18nManager.isRTL !== shouldRtl) {
      I18nManager.allowRTL(shouldRtl);
      I18nManager.forceRTL(shouldRtl);
    }
    router.replace(`/${next}/account/settings` as `/`);
  };

  const saveProfile = async () => {
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await updateMe({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim() || null,
        city: city.trim() || null,
        emirate: emirate || null,
        preferred_locale: preferredLocale,
      });
      await refreshMe();
      setMessage(t('account.settingsSaved'));
      if (preferredLocale !== locale) {
        await applyLocale(preferredLocale);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    setError(null);
    setMessage(null);
    if (newPassword.trim().length < 8) {
      setError(t('account.passwordTooShort'));
      return;
    }
    setChangingPw(true);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setMessage(t('account.passwordUpdated'));
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: spacing.xxl + bottomInset },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        >
          <AppText variant="title">{t('account.settings')}</AppText>
          <AppText muted>{t('account.settingsHint')}</AppText>

          <AppText variant="label">{t('account.profileSection')}</AppText>
          <TextField
            label={t('auth.firstName')}
            value={firstName}
            onChangeText={setFirstName}
          />
          <TextField
            label={t('auth.lastName')}
            value={lastName}
            onChangeText={setLastName}
          />
          <TextField label={t('auth.phone')} value={phone} onChangeText={setPhone} />
          <TextField label={t('sell.city')} value={city} onChangeText={setCity} />
          <SelectField
            label={t('home.emirate')}
            value={emirate}
            clearable
            clearLabel={t('filters.any')}
            options={emirateOptions.map((e) => ({ value: e, label: e }))}
            onChange={setEmirate}
          />
          <SelectField
            label={t('common.language')}
            value={preferredLocale}
            options={[
              { value: 'en', label: t('account.localeEn') },
              { value: 'ar', label: t('account.localeAr') },
            ]}
            onChange={(v) => setPreferredLocale(v === 'ar' ? 'ar' : 'en')}
          />
          <Button
            label={t('account.saveProfile')}
            loading={saving}
            onPress={() => void saveProfile()}
          />

          <AppText variant="label" style={{ marginTop: spacing.lg }}>
            {t('account.passwordSection')}
          </AppText>
          <TextField
            label={t('account.currentPassword')}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            autoComplete="password"
          />
          <TextField
            label={t('account.newPassword')}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            autoComplete="new-password"
          />
          <Button
            label={t('account.changePassword')}
            variant="secondary"
            loading={changingPw}
            disabled={!currentPassword || !newPassword}
            onPress={() => void savePassword()}
          />

          {message ? (
            <AppText style={{ color: colors.success }}>{message}</AppText>
          ) : null}
          {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
});
