import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { AppText } from './AppText';
import { colors, fonts, radii, spacing } from '@/src/theme/tokens';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  dense?: boolean;
  /** When true with secureTextEntry, shows an accessible eye toggle. Default true. */
  showSecureToggle?: boolean;
};

export function TextField({
  label,
  error,
  hint,
  style,
  onFocus,
  onBlur,
  secureTextEntry,
  showSecureToggle = true,
  dense,
  ...rest
}: Props) {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const canToggle = Boolean(secureTextEntry) && showSecureToggle;
  const hidden = canToggle ? !revealed : Boolean(secureTextEntry);

  return (
    <View style={[styles.wrap, dense && styles.wrapDense]}>
      {label ? (
        <AppText variant="overline" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View style={styles.inputRow}>
        <TextInput
          placeholderTextColor={colors.muted}
          accessibilityLabel={label}
          {...rest}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            dense && styles.inputDense,
            canToggle && styles.inputWithToggle,
            focused && styles.inputFocused,
            focused && dense && styles.inputFocusedDense,
            focused && canToggle && styles.inputFocusedWithToggle,
            error ? styles.inputError : null,
            style,
          ]}
        />
        {canToggle ? (
          <Pressable
            onPress={() => setRevealed((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={
              revealed ? t('auth.hidePassword') : t('auth.showPassword')
            }
            accessibilityState={{ selected: revealed }}
            hitSlop={10}
            style={({ pressed }) => [
              styles.toggle,
              pressed && styles.togglePressed,
            ]}
          >
            <SymbolView
              name={
                revealed
                  ? {
                      ios: 'eye.slash',
                      android: 'visibility_off',
                      web: 'visibility_off',
                    }
                  : {
                      ios: 'eye',
                      android: 'visibility',
                      web: 'visibility',
                    }
              }
              size={22}
              tintColor={colors.sandDeep}
              fallback={
                <Text style={styles.toggleFallback}>{revealed ? 'Hide' : 'Show'}</Text>
              }
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" style={styles.error}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption">{hint}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs, marginBottom: spacing.md },
  wrapDense: { marginBottom: spacing.sm, gap: 3 },
  label: {
    color: colors.sandDeep,
    marginBottom: 2,
  },
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.field,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
    minHeight: 44,
  },
  inputDense: {
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
  },
  inputWithToggle: {
    paddingEnd: 48,
  },
  inputFocused: {
    borderColor: colors.sand,
    borderWidth: 2,
    paddingStart: 13,
    paddingEnd: 13,
    paddingVertical: 12,
    backgroundColor: colors.field,
  },
  inputFocusedDense: {
    paddingVertical: 5,
  },
  inputFocusedWithToggle: {
    paddingEnd: 47,
  },
  inputError: {
    borderColor: colors.danger,
  },
  toggle: {
    position: 'absolute',
    end: 10,
    height: 36,
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
  },
  togglePressed: {
    backgroundColor: colors.sandMuted,
  },
  toggleFallback: {
    fontSize: 11,
    fontFamily: fonts.bodyMedium,
    color: colors.sandDeep,
  },
  error: {
    color: colors.danger,
  },
});
