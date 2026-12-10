import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

/**
 * Sell tab stays inside Tabs (instant switch). Wizard steps live on the
 * outer stack under `/sell/*` and get a back control via SiteHeader.
 */
export default function SellTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  return (
    <Screen narrow>
      <PageHeader
        title={t('sell.title')}
        eyebrow={t('brand')}
        subtitle={t('home.sellStripBody')}
      />
      <View style={styles.hero}>
        <LinearGradient
          colors={[colors.inkSoft, colors.tealInk]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <AppText variant="overline" style={{ color: colors.sand }}>
          {t('nav.sell')}
        </AppText>
        <AppText variant="title" style={{ color: colors.paper }}>
          {t('home.sellStripTitle')}
        </AppText>
        <AppText variant="caption" style={{ color: 'rgba(247,250,251,0.78)' }}>
          {t('sell.feeStrip')}
        </AppText>
      </View>
      <Surface elevated>
        <AppText muted>{t('sell.autoExpire')}</AppText>
        <Button
          label={t('home.start')}
          onPress={() => router.push(`/${locale}/sell/details` as `/`)}
        />
        <Button
          label={t('nav.browse')}
          variant="secondary"
          onPress={() => router.push(`/${locale}/browse` as `/`)}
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
    minHeight: 140,
    justifyContent: 'flex-end',
  },
});
