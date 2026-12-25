import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { Vehicle } from '@/src/types/api';
import {
  formatAed,
  vehiclePhotoUrls,
  vehicleRegionalSpecs,
  vehicleYearModel,
} from '@/src/utils/format';
import { colors, placeholderCarImages, radii, shadows } from '@/src/theme/tokens';
import { addFavorite, listFavorites, removeFavorite } from '@/src/api/favorites';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiMediaImage } from './ApiMediaImage';
import { AppText } from './ui/AppText';

type Props = {
  vehicle: Vehicle;
  onPress: () => void;
  placeholderIndex?: number;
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
  const router = useRouter();
  const { user } = useAuth();
  const qc = useQueryClient();
  const photos = vehiclePhotoUrls(vehicle);
  const [photoState, setPhotoState] = useState({ id: vehicle.id, index: 0 });
  const photoIndex = photoState.id === vehicle.id ? photoState.index : 0;
  const photoCount = Math.max(photos.length, 1);
  const safeIndex = photos.length ? photoIndex % photos.length : 0;
  const photo = photos[safeIndex] ?? null;

  const favorites = useQuery({
    queryKey: ['favorites'],
    queryFn: listFavorites,
    enabled: !!user,
  });
  const saved = (favorites.data ?? []).some((item) => item.id === vehicle.id);

  const toggleSave = useMutation({
    mutationFn: async () => {
      if (saved) await removeFavorite(vehicle.id);
      else await addFavorite(vehicle.id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const goPhoto = (delta: number) => {
    if (photos.length < 2) return;
    setPhotoState({
      id: vehicle.id,
      index: (safeIndex + delta + photos.length) % photos.length,
    });
  };

  const city =
    vehicle.city &&
    vehicle.emirate &&
    vehicle.city.trim().toLowerCase() === vehicle.emirate.trim().toLowerCase()
      ? null
      : vehicle.city;
  const line3 = [vehicle.trim, vehicleRegionalSpecs(vehicle), vehicle.emirate, city].filter(
    Boolean,
  );

  return (
    <View style={styles.wrap}>
      <View style={[styles.card, shadows.card, compact && styles.cardCompact]}>
        <View style={styles.imageWrap}>
          <Pressable onPress={onPress} accessibilityRole="link" style={styles.imagePress}>
            {photo ? (
              <ApiMediaImage
                uri={photo}
                style={styles.image}
                contentFit="cover"
                recyclingKey={`vehicle-${vehicle.id}-${safeIndex}`}
              />
            ) : (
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
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? t('detail.saved') : t('detail.save')}
            onPress={() => {
              if (!user) {
                router.push(`/${locale}/auth/login` as `/`);
                return;
              }
              toggleSave.mutate();
            }}
            style={styles.heart}
          >
            <AppText style={[styles.heartIcon, saved && styles.heartSaved]}>
              {saved ? '♥' : '♡'}
            </AppText>
          </Pressable>

          {photos.length > 1 ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('detail.prevPhoto')}
                onPress={() => goPhoto(-1)}
                style={[styles.arrow, styles.arrowPrev]}
              >
                <AppText style={styles.arrowText}>‹</AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('detail.nextPhoto')}
                onPress={() => goPhoto(1)}
                style={[styles.arrow, styles.arrowNext]}
              >
                <AppText style={styles.arrowText}>›</AppText>
              </Pressable>
            </>
          ) : null}

          <View style={styles.count}>
            <AppText style={styles.countText}>
              {safeIndex + 1}/{photoCount}
            </AppText>
          </View>
        </View>

        <Pressable onPress={onPress} accessibilityRole="link">
          <View style={[styles.body, compact && styles.bodyCompact]}>
            <AppText variant="price" style={[styles.price, compact && styles.priceCompact]}>
              {formatAed(vehicle.price_aed, locale)}
            </AppText>
            <AppText variant="label" numberOfLines={1} style={styles.title}>
              {vehicleYearModel(vehicle, locale)}
            </AppText>
            {line3.length ? (
              <AppText variant="caption" numberOfLines={2} style={styles.metaText}>
                {line3.join(' · ')}
              </AppText>
            ) : null}
            <AppText variant="caption" style={styles.viewListing}>
              {t('browse.viewListing')}
            </AppText>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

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
    backgroundColor: colors.mistDeep,
    position: 'relative',
  },
  imagePress: {
    width: '100%',
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  heart: {
    position: 'absolute',
    top: 10,
    end: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(250,245,235,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  heartIcon: {
    fontSize: 18,
    lineHeight: 22,
    color: colors.ink,
  },
  heartSaved: {
    color: colors.danger,
  },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,248,240,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  arrowPrev: { start: 8 },
  arrowNext: { end: 8 },
  arrowText: {
    fontSize: 22,
    lineHeight: 24,
    color: colors.ink,
    marginTop: -2,
  },
  count: {
    position: 'absolute',
    bottom: 8,
    end: 8,
    backgroundColor: 'rgba(36,35,32,0.72)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 3,
  },
  countText: {
    color: colors.paper,
    fontSize: 11,
    lineHeight: 14,
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 4,
    backgroundColor: colors.paper,
  },
  bodyCompact: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 3,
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
    fontSize: 14,
    lineHeight: 19,
    color: colors.ink,
  },
  metaText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
  viewListing: {
    color: colors.sandDeep,
    marginTop: 4,
    fontWeight: '600',
  },
  atmosphereLabel: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    right: 12,
    color: colors.paper,
  },
});
