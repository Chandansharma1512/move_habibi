import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { Surface } from '@/src/components/layout/Surface';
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
    void setSellDraftId(null);
  }, []);

  return (
    <Screen narrow>
      <View style={styles.hero}>
        <LinearGradient
          colors={[colors.success, colors.tealInk]}
          style={StyleSheet.absoluteFill}
        />
        <AppText variant="overline" style={{ color: colors.sand }}>
          {t('sell.pay')}
        </AppText>
        <AppText variant="headline" style={{ color: colors.paper }}>
          {t('sell.successTitle')}
        </AppText>
      </View>
      <Surface elevated>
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
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 8,
    overflow: 'hidden',
    padding: spacing.xl,
    gap: spacing.sm,
    minHeight: 150,
    justifyContent: 'flex-end',
  },
});
