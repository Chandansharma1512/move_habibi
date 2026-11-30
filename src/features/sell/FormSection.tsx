import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors, spacing } from '@/src/theme/tokens';

type Props = {
  title: string;
  children: React.ReactNode;
  /** Start expanded (default true on wide layouts via parent). */
  defaultOpen?: boolean;
};

/** Collapsible section for Specs / Condition / Description on the details form. */
export function FormSection({ title, children, defaultOpen = true }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen((v) => !v)}
        style={styles.header}
      >
        <AppText variant="label">{title}</AppText>
        <AppText variant="caption">{open ? '▴' : '▾'}</AppText>
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  body: { gap: 0 },
});
