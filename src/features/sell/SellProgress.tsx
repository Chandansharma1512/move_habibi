import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '@/src/components/ui/AppText';
import { colors, radii, spacing } from '@/src/theme/tokens';

const STEPS = ['details', 'photos', 'preview', 'pay'] as const;

export function SellProgress({ active }: { active: (typeof STEPS)[number] }) {
  const { t, i18n } = useTranslation();
  const activeIndex = STEPS.indexOf(active);
  const isRtl = i18n.language === 'ar';

  return (
    <View style={styles.wrap}>
      <AppText variant="overline" style={{ color: colors.sandDeep }}>
        {t('sell.feeStrip')}
      </AppText>
      <AppText variant="headline" style={{ fontSize: 28 }}>
        {t('sell.title')}
      </AppText>
      <View style={[styles.track, isRtl && styles.trackRtl]}>
        {STEPS.map((step, i) => {
          const done = i < activeIndex;
          const current = i === activeIndex;
          return (
            <View key={step} style={styles.step}>
              <View
                style={[
                  styles.pill,
                  (done || current) && styles.pillOn,
                  current && styles.pillCurrent,
                ]}
              >
                <AppText
                  variant="caption"
                  style={{
                    color: done || current ? colors.paper : colors.muted,
                    fontWeight: current ? '600' : '400',
                  }}
                >
                  {i + 1}. {t(`sell.${step === 'pay' ? 'pay' : step}`)}
                </AppText>
              </View>
              {i < STEPS.length - 1 ? <View style={styles.connector} /> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, marginBottom: spacing.sm },
  track: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },
  trackRtl: { flexDirection: 'row-reverse' },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radii.sm,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pillOn: {
    backgroundColor: colors.tealInk,
    borderColor: colors.tealInk,
  },
  pillCurrent: {
    backgroundColor: colors.tealBright,
    borderColor: colors.sand,
  },
  connector: {
    width: 12,
    height: 1,
    backgroundColor: colors.line,
  },
});
