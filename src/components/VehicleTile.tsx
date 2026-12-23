import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import type { Vehicle } from '@/src/types/api';
import { formatAed, formatKm, vehiclePhotoUrls, vehicleTitle } from '@/src/utils/format';
import { colors, placeholderCarImages, radii, shadows, spacing } from '@/src/theme/tokens';
import { ApiMediaImage } from './ApiMediaImage';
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
  const photos = vehiclePhotoUrls(vehicle);
  const [photoState, setPhotoState] = useState({ id: vehicle.id, index: 0 });
  const photoIndex = photoState.id === vehicle.id ? photoState.index : 0;
  const photo = photos[photoIndex] ?? null;
  const scale = useRef(new Animated.Value(1)).current;

  const onHoverIn = () => {
    Animated.spring(scale, {
      toValue: 1.02,
      useNativeDriver: true,
      friction: 7,
    }).start();
  };
  const onHoverOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 7,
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
            <ApiMediaImage
              uri={photo}
              style={styles.image}
              contentFit="cover"
              recyclingKey={`vehicle-${vehicle.id}-${photoIndex}`}
              onError={() =>
                setPhotoState((state) => ({
                  id: vehicle.id,
                  index: (state.id === vehicle.id ? state.index : 0) + 1,
                }))
              }
            />
          ) : (
            <>
              <Image
                source={{
                  uri: placeholderCarImages[placeholderIndex % placeholderCarImages.length],
                }}
                style={styles.image}
                contentFit="cover"
                transition={220}
                cachePolicy="memory-disk"
                recyclingKey={`vehicle-ph-${vehicle.id}`}
              />
              <LinearGradient
                colors={['transparent', 'rgba(10,16,20,0.58)']}
                style={StyleSheet.absoluteFill}
              />
            </>
          )}
          <LinearGradient
            colors={['rgba(10,16,20,0.22)', 'transparent', 'rgba(10,16,20,0.1)']}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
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
          <AppText variant="price" style={[styles.price, compact && styles.priceCompact]}>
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
            colors={['transparent', 'rgba(10,16,20,0.72)']}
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
    borderRadius: radii.md,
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
    start: 10,
    top: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(208,176,126,0.35)',
  },
  badgePrivate: {
    backgroundColor: 'rgba(10,16,20,0.82)',
  },
  badgeDealer: {
    backgroundColor: 'rgba(12,56,64,0.94)',
  },
  badgeText: {
    color: colors.sand,
    letterSpacing: 0.7,
    fontSize: 10,
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 5,
    backgroundColor: colors.paper,
  },
  bodyCompact: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 4,
  },
  price: {
    color: colors.price,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  priceCompact: {
    fontSize: 18,
    lineHeight: 22,
  },
  title: {
    fontSize: 13.5,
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
    opacity: 0.75,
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
