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
  dense?: boolean;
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
  dense,
}: Props) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={[styles.wrap, dense && styles.wrapDense]}>
      {label ? (
        <AppText variant="overline" style={[styles.label, { color: colors.sandDeep }]}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => setOpen((v) => !v)}
        style={[
          styles.trigger,
          dense && styles.triggerDense,
          disabled && styles.disabled,
          open && styles.triggerOpen,
          open && dense && styles.triggerOpenDense,
        ]}
      >
        <AppText
          variant="body"
          style={{
            color: selected ? colors.ink : colors.muted,
            flex: 1,
            fontSize: dense ? 13 : 15,
          }}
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
                style={[styles.option, dense && styles.optionDense]}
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
                style={[
                  styles.option,
                  dense && styles.optionDense,
                  opt.value === value && styles.optionActive,
                ]}
              >
                <AppText
                  variant="label"
                  style={{ color: opt.value === value ? colors.sandDeep : colors.ink, fontSize: dense ? 13 : 14 }}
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
  wrapDense: { marginBottom: spacing.sm, gap: 3 },
  label: { marginBottom: 2 },
  trigger: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.field,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  triggerDense: {
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  triggerOpen: {
    borderColor: colors.sand,
    borderWidth: 2,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  triggerOpenDense: {
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  disabled: { opacity: 0.5 },
  menu: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.sm,
    backgroundColor: colors.paper,
    marginTop: -spacing.xs,
    overflow: 'hidden',
  },
  menuScroll: { maxHeight: 200 },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  optionDense: {
    paddingVertical: 8,
  },
  optionActive: {
    backgroundColor: colors.tealGlow,
  },
});
