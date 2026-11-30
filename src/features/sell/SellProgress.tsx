import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '@/src/components/ui/AppText';
import { colors, spacing } from '@/src/theme/tokens';

const STEPS = ['details', 'photos', 'preview', 'pay'] as const;

export function SellProgress({ active }: { active: (typeof STEPS)[number] }) {
  const { t, i18n } = useTranslation();
  const activeIndex = STEPS.indexOf(active);
  const isRtl = i18n.language === 'ar';

  return (
    <View style={styles.wrap}>
      <AppText variant="title">{t('sell.title')}</AppText>
      <View style={[styles.row, isRtl && styles.rowRtl]}>
        {STEPS.map((step, i) => (
          <View key={step} style={[styles.step, isRtl && styles.stepRtl]}>
            <View
              style={[
                styles.dot,
                i <= activeIndex ? styles.dotActive : null,
              ]}
            />
            <AppText
              variant="caption"
              style={{ color: i === activeIndex ? colors.ink : colors.muted }}
            >
              {t(`sell.${step === 'pay' ? 'pay' : step}`)}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" muted>
        {t('sell.feeStrip')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginBottom: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  rowRtl: { flexDirection: 'row-reverse' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepRtl: { flexDirection: 'row-reverse' },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.line,
  },
  dotActive: { backgroundColor: colors.tealInk },
});
