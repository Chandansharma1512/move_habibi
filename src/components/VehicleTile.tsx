import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import type { Vehicle } from '@/src/types/api';
import { formatAed, formatKm, vehiclePhoto, vehicleTitle } from '@/src/utils/format';
import { colors, placeholderCarImages, radii, shadows, spacing } from '@/src/theme/tokens';
import { AppText } from './ui/AppText';

type Props = {
  vehicle: Vehicle;
  onPress: () => void;
  placeholderIndex?: number;
};

export function VehicleTile({ vehicle, onPress, placeholderIndex = 0 }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ar' ? 'ar' : 'en';
  const photo = vehiclePhoto(vehicle);
  const scale = useRef(new Animated.Value(1)).current;

  const onHoverIn = () => {
    Animated.spring(scale, {
      toValue: 1.02,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };
  const onHoverOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      onPressIn={onHoverIn}
      onPressOut={onHoverOut}
      style={styles.wrap}
      accessibilityRole="link"
    >
      <Animated.View style={{ transform: [{ scale }], gap: spacing.sm }}>
        <View style={[styles.imageWrap, shadows.lift]}>
          {photo ? (
            <Image
              source={{ uri: photo }}
              style={styles.image}
              contentFit="cover"
              transition={200}
              cachePolicy="memory-disk"
              recyclingKey={`vehicle-${vehicle.id}`}
              accessibilityLabel={vehicleTitle(vehicle, locale)}
            />
          ) : (
            <>
              <Image
                source={{
                  uri: placeholderCarImages[placeholderIndex % placeholderCarImages.length],
                }}
                style={styles.image}
                contentFit="cover"
                transition={200}
                cachePolicy="memory-disk"
                recyclingKey={`vehicle-ph-${vehicle.id}`}
              />
              <LinearGradient
                colors={['transparent', 'rgba(11,18,21,0.55)']}
                style={StyleSheet.absoluteFill}
              />
            </>
          )}
          <View style={styles.badge}>
            <AppText variant="overline" style={styles.badgeText}>
              {vehicle.listing_type === 'dealer' ? t('browse.dealer') : t('browse.private')}
            </AppText>
          </View>
        </View>
        <AppText variant="label" numberOfLines={2}>
          {vehicleTitle(vehicle, locale)}
        </AppText>
        <AppText variant="price">{formatAed(vehicle.price_aed, locale)}</AppText>
        <AppText variant="caption">
          {[vehicle.emirate, formatKm(vehicle.mileage_km)].filter(Boolean).join(' · ')}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

/** Visual-only tiles when API inventory is empty — not presented as live listings. */
export function AtmosphereTile({
  index,
  label,
  onPress,
}: {
  index: number;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.wrap} disabled={!onPress}>
      <View style={[styles.imageWrap, shadows.lift]}>
        <Image
          source={{ uri: placeholderCarImages[index % placeholderCarImages.length] }}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={`atmosphere-${index}`}
        />
        <LinearGradient
          colors={['transparent', 'rgba(11,18,21,0.65)']}
          style={StyleSheet.absoluteFill}
        />
        <AppText variant="caption" style={styles.atmosphereLabel}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minWidth: 160,
  },
  imageWrap: {
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: colors.inkSoft,
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 2,
  },
  badge: {
    position: 'absolute',
    start: 10,
    bottom: 10,
    backgroundColor: 'rgba(11,18,21,0.72)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  badgeText: {
    color: colors.sand,
    letterSpacing: 0.8,
  },
  atmosphereLabel: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    right: 12,
    color: colors.paper,
  },
});
