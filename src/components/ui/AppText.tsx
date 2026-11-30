import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, fonts } from '@/src/theme/tokens';

type Variant = 'display' | 'title' | 'body' | 'caption' | 'label' | 'price';

const variantStyle: Record<Variant, TextStyle> = {
  display: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 48,
    color: colors.ink,
  },
  title: {
    fontFamily: fonts.bodySemi,
    fontSize: 20,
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
    fontFamily: fonts.bodySemi,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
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
          variant === 'display'
            ? fonts.arabicBold
            : variant === 'title' || variant === 'price'
              ? fonts.arabicMedium
              : fonts.arabic,
        writingDirection: 'rtl',
      }
    : undefined;

  return (
    <Text
      {...rest}
      style={[
        base,
        arOverride,
        muted ? { color: colors.muted } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}
