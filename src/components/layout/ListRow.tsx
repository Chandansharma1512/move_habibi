import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors, spacing } from '@/src/theme/tokens';

export function ListRow({
  title,
  subtitle,
  onPress,
  last,
  destructive,
}: {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  last?: boolean;
  destructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        !last && styles.border,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.copy}>
        <AppText
          variant="label"
          style={destructive ? { color: colors.danger } : undefined}
        >
          {title}
        </AppText>
        {subtitle ? <AppText variant="caption">{subtitle}</AppText> : null}
      </View>
      {onPress ? (
        <AppText muted style={{ fontSize: 18 }}>
          ›
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: 56,
  },
  border: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  pressed: {
    backgroundColor: colors.mist,
  },
  copy: { flex: 1, gap: 2 },
});
