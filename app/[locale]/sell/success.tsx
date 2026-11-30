import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function SellSuccessScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <View style={styles.content}>
        <AppText variant="title">{t('sell.successTitle')}</AppText>
        <AppText muted>{t('sell.successBody')}</AppText>
        <Button
          label={t('account.listings')}
          onPress={() => router.replace(`/${locale}/account/listings` as `/`)}
        />
        <Button
          label={t('nav.home')}
          variant="secondary"
          onPress={() => router.replace(`/${locale}` as `/`)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, gap: spacing.md },
});
