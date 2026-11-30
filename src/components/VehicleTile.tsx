import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import type { Vehicle } from '@/src/types/api';
import { formatAed, formatKm, vehiclePhoto, vehicleTitle } from '@/src/utils/format';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { AppText } from './ui/AppText';

type Props = {
  vehicle: Vehicle;
  onPress: () => void;
};

export function VehicleTile({ vehicle, onPress }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ar' ? 'ar' : 'en';
  const photo = vehiclePhoto(vehicle);

  return (
    <Pressable onPress={onPress} style={styles.wrap} accessibilityRole="link">
      <View style={styles.imageWrap}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]} />
        )}
      </View>
      <AppText variant="label" numberOfLines={2}>
        {vehicleTitle(vehicle, locale)}
      </AppText>
      <AppText variant="price">{formatAed(vehicle.price_aed, locale)}</AppText>
      <AppText variant="caption">
        {[vehicle.emirate, formatKm(vehicle.mileage_km), vehicle.listing_type === 'dealer' ? t('browse.dealer') : t('browse.private')]
          .filter(Boolean)
          .join(' · ')}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 160,
  },
  imageWrap: {
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: colors.line,
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 2,
  },
  placeholder: {
    backgroundColor: colors.inkSoft,
  },
});
