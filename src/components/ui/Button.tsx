import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { AppText } from './AppText';
import { colors, radii, shadows, spacing } from '@/src/theme/tokens';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'sand';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
}: Props) {
  const isDisabled = disabled || loading;
  const labelColor =
    variant === 'primary' || variant === 'danger'
      ? colors.paper
      : variant === 'sand'
        ? colors.ink
        : variant === 'secondary'
          ? colors.ink
          : colors.tealInk;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        variant === 'sand' && styles.sand,
        pressed && !isDisabled
          ? variant === 'primary'
            ? styles.primaryHover
            : variant === 'sand'
              ? styles.sandHover
              : styles.pressed
          : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <AppText variant="label" style={{ color: labelColor, letterSpacing: 0.2 }}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  primary: {
    backgroundColor: colors.tealInk,
    ...shadows.lift,
  },
  primaryHover: {
    backgroundColor: colors.tealBright,
  },
  secondary: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  ghost: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.sm,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  sand: {
    backgroundColor: colors.sand,
    ...shadows.card,
  },
  sandHover: {
    backgroundColor: colors.sandDeep,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.5,
  },
});
