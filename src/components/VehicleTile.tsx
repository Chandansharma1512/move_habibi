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
  /** denser marketplace tile (browse grid) */
  compact?: boolean;
};

export function VehicleTile({
  vehicle,
  onPress,
  placeholderIndex = 0,
  compact = false,
}: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ar' ? 'ar' : 'en';
  const photo = vehiclePhoto(vehicle);
  const scale = useRef(new Animated.Value(1)).current;

  const onHoverIn = () => {
    Animated.spring(scale, {
      toValue: 1.015,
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

  const metaParts = [
    vehicle.year ? String(vehicle.year) : null,
    formatKm(vehicle.mileage_km),
    vehicle.emirate,
  ].filter(Boolean);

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
      <Animated.View
        style={[
          styles.card,
          shadows.card,
          compact && styles.cardCompact,
          { transform: [{ scale }] },
        ]}
      >
        <View style={styles.imageWrap}>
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
          <View
            style={[
              styles.badge,
              vehicle.listing_type === 'dealer' ? styles.badgeDealer : styles.badgePrivate,
            ]}
          >
            <AppText variant="overline" style={styles.badgeText}>
              {vehicle.listing_type === 'dealer' ? t('browse.dealer') : t('browse.private')}
            </AppText>
          </View>
        </View>

        <View style={[styles.body, compact && styles.bodyCompact]}>
          <AppText variant="price" style={styles.price}>
            {formatAed(vehicle.price_aed, locale)}
          </AppText>
          <AppText variant="label" numberOfLines={2} style={styles.title}>
            {vehicleTitle(vehicle, locale)}
          </AppText>
          <View style={styles.metaRow}>
            {metaParts.map((part, i) => (
              <React.Fragment key={`${part}-${i}`}>
                {i > 0 ? <View style={styles.metaDot} /> : null}
                <AppText variant="caption" style={styles.metaText}>
                  {part}
                </AppText>
              </React.Fragment>
            ))}
          </View>
          {vehicle.listing_type === 'dealer' && vehicle.dealer?.business_name ? (
            <AppText variant="caption" numberOfLines={1} style={styles.dealerName}>
              {vehicle.dealer.business_name}
            </AppText>
          ) : null}
        </View>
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
      <View style={[styles.card, shadows.card]}>
        <View style={styles.imageWrap}>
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
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minWidth: 148,
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
  },
  cardCompact: {
    borderColor: colors.line,
  },
  imageWrap: {
    backgroundColor: colors.inkSoft,
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  badge: {
    position: 'absolute',
    start: 8,
    top: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  badgePrivate: {
    backgroundColor: 'rgba(11,18,21,0.78)',
  },
  badgeDealer: {
    backgroundColor: 'rgba(14,61,69,0.92)',
  },
  badgeText: {
    color: colors.sand,
    letterSpacing: 0.6,
    fontSize: 10,
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 4,
  },
  bodyCompact: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 3,
  },
  price: {
    color: colors.price,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  title: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 0,
    marginTop: 2,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.sandDeep,
    marginHorizontal: 6,
    opacity: 0.7,
  },
  metaText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  dealerName: {
    color: colors.tealBright,
    marginTop: 2,
  },
  atmosphereLabel: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    right: 12,
    color: colors.paper,
  },
});
