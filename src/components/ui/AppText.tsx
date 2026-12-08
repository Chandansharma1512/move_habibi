import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, fonts } from '@/src/theme/tokens';

type Variant = 'display' | 'headline' | 'title' | 'body' | 'caption' | 'label' | 'price' | 'overline';

const variantStyle: Record<Variant, TextStyle> = {
  display: {
    fontFamily: fonts.displayBold,
    fontSize: 48,
    lineHeight: 56,
    letterSpacing: 0.6,
    color: colors.ink,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40,
    color: colors.ink,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    color: colors.ink,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  caption: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  price: {
    fontFamily: fonts.bodyBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.price,
    fontVariant: ['tabular-nums'],
  },
  overline: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
  },
};

type Props = TextProps & {
  variant?: Variant;
  muted?: boolean;
};

export function AppText({
  variant = 'body',
  muted,
  style,
  children,
  ...rest
}: Props) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const base = variantStyle[variant];
  const arOverride: TextStyle | undefined = isAr
    ? {
        fontFamily:
          variant === 'display' || variant === 'headline'
            ? fonts.arabicBold
            : variant === 'title' || variant === 'price'
              ? fonts.arabicMedium
              : fonts.arabic,
        writingDirection: 'rtl',
        letterSpacing: 0,
        textTransform: variant === 'overline' ? 'none' : undefined,
      }
    : undefined;

  return (
    <Text
      {...rest}
      style={[base, arOverride, muted ? { color: colors.muted } : null, style]}
    >
      {children}
    </Text>
  );
}
