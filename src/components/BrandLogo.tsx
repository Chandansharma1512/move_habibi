import React from 'react';
import { Image } from 'expo-image';
import { StyleSheet, type StyleProp, type ImageStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

const logoSource = require('../../assets/branding/move-habibi-logo.png');

type BrandLogoProps = {
  size?: number;
  style?: StyleProp<ImageStyle>;
  /** Override accessibility label; defaults to translated brand name. */
  accessibilityLabel?: string;
};

/**
 * Official Move Habibi mark (forest-green squircle, cream/gold wordmark).
 * Use in headers and auth brand slots — keep a11y label as the brand name.
 */
export function BrandLogo({
  size = 40,
  style,
  accessibilityLabel,
}: BrandLogoProps) {
  const { t } = useTranslation();
  const label = accessibilityLabel ?? t('brand');

  return (
    <Image
      source={logoSource}
      style={[styles.logo, { width: size, height: size }, style]}
      contentFit="contain"
      accessibilityLabel={label}
      accessibilityRole="image"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    borderRadius: 10,
  },
});
