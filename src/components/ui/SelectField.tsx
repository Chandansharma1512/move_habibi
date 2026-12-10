import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radii, spacing } from '@/src/theme/tokens';

export type SelectOption = {
  value: string;
  label: string;
};

type Props = {
  label?: string;
  placeholder?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Allow clearing to empty string */
  clearable?: boolean;
  clearLabel?: string;
};

/**
 * Compact chip / expand select — works on web + native without platform pickers.
 */
export function SelectField({
  label,
  placeholder,
  value,
  options,
  onChange,
  disabled,
  clearable,
  clearLabel = 'Any',
}: Props) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="overline" style={[styles.label, { color: colors.sandDeep }]}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => setOpen((v) => !v)}
        style={[styles.trigger, disabled && styles.disabled, open && styles.triggerOpen]}
      >
        <AppText
          variant="body"
          style={{ color: selected ? colors.ink : colors.muted, flex: 1 }}
          numberOfLines={1}
        >
          {selected?.label ?? placeholder ?? clearLabel}
        </AppText>
        <AppText variant="caption">{open ? '▴' : '▾'}</AppText>
      </Pressable>
      {open ? (
        <View style={styles.menu}>
          <ScrollView style={styles.menuScroll} nestedScrollEnabled keyboardShouldPersistTaps="handled">
            {clearable ? (
              <Pressable
                onPress={() => {
                  onChange('');
                  setOpen(false);
                }}
                style={styles.option}
              >
                <AppText muted>{clearLabel}</AppText>
              </Pressable>
            ) : null}
            {options.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={[styles.option, opt.value === value && styles.optionActive]}
              >
                <AppText
                  variant="label"
                  style={{ color: opt.value === value ? colors.tealInk : colors.ink }}
                >
                  {opt.label}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs, marginBottom: spacing.md, zIndex: 1 },
  label: { marginBottom: 2 },
  trigger: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  triggerOpen: {
    borderColor: colors.sand,
    borderWidth: 2,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  disabled: { opacity: 0.5 },
  menu: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.md,
    backgroundColor: colors.paper,
    marginTop: -spacing.sm,
    overflow: 'hidden',
  },
  menuScroll: { maxHeight: 220 },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  optionActive: {
    backgroundColor: colors.tealGlow,
  },
});
