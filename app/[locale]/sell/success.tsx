import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { setSellDraftId } from '@/src/features/sell/draftStore';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function SellSuccessScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  useEffect(() => {
    // Clear wizard draft so a new listing starts fresh.
    void setSellDraftId(null);
  }, []);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <View style={styles.content}>
        <AppText variant="title">{t('sell.successTitle')}</AppText>
        <AppText muted>{t('sell.successBody')}</AppText>
        <AppText variant="caption">{t('sell.successHint')}</AppText>
        <Button
          label={t('account.listings')}
          onPress={() => router.replace(`/${locale}/account/listings` as `/`)}
        />
        <Button
          label={t('account.payments')}
          variant="secondary"
          onPress={() => router.replace(`/${locale}/account/payments` as `/`)}
        />
        <Button
          label={t('nav.home')}
          variant="ghost"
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
