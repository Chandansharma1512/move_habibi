import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors, spacing } from '@/src/theme/tokens';

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  trailing,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  trailing?: React.ReactNode;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.rule} />
      <View style={styles.row}>
        <View style={styles.copy}>
          {eyebrow ? (
            <AppText variant="overline" style={{ color: colors.sandDeep }}>
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="headline" style={styles.title}>
            {title}
          </AppText>
          {subtitle ? <AppText muted>{subtitle}</AppText> : null}
        </View>
        {trailing}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  rule: {
    width: 48,
    height: 3,
    backgroundColor: colors.sand,
    borderRadius: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  copy: { flex: 1, gap: spacing.xs },
  title: { fontSize: 28, lineHeight: 34 },
});
