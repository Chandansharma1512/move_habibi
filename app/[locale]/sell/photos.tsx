import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { ApiMediaImage } from '@/src/components/ApiMediaImage';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { ErrorState } from '@/src/components/ErrorState';
import { SellProgress } from '@/src/features/sell/SellProgress';
import { uploadVehiclePhotos } from '@/src/features/sell/photoUpload';
import {
  getSellDraftId,
  hydrateSellDraftId,
} from '@/src/features/sell/draftStore';
import { deletePhoto, previewVehicle } from '@/src/api/vehicles';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, radii, spacing } from '@/src/theme/tokens';
import { useNativeBottomInset } from '@/src/utils/safeArea';

const MIN_PHOTOS = 4;
const MAX_PHOTOS = 15;

export default function SellPhotosScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const qc = useQueryClient();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();

  const [draftId, setDraftId] = useState<string | null>(getSellDraftId());
  const [ready, setReady] = useState(!!draftId);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const id = await hydrateSellDraftId();
      setDraftId(id);
      setReady(true);
    })();
  }, []);

  const query = useQuery({
    queryKey: ['vehicle-preview', draftId],
    queryFn: () => previewVehicle(draftId!),
    enabled: ready && !!draftId,
    retry: 1,
  });

  const photos = [...(query.data?.photos ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );
  const count = photos.length;

  const upload = useMutation({
    mutationFn: async (assets: ImagePicker.ImagePickerAsset[]) => {
      if (!draftId) throw new Error('Missing draft');
      return uploadVehiclePhotos(draftId, assets);
    },
    onSuccess: async () => {
      setMessage(null);
      setError(null);
      await qc.invalidateQueries({ queryKey: ['vehicle-preview', draftId] });
    },
    onError: (err) => {
      // Handled inline — never rethrow; avoids LogBox "Uncaught (in promise)" redbox.
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  const remove = useMutation({
    mutationFn: async (imageId: string) => {
      if (!draftId) throw new Error('Missing draft');
      return deletePhoto(draftId, imageId);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['vehicle-preview', draftId] });
    },
    onError: (err) => {
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  const pickPhotos = async () => {
    setError(null);
    setMessage(null);
    if (!draftId) return;

    const remaining = MAX_PHOTOS - count;
    if (remaining <= 0) {
      setMessage(t('sell.photoMax'));
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError(t('sell.photoPermission'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.length) return;

    const assets = result.assets.slice(0, remaining);
    if (count + assets.length > MAX_PHOTOS) {
      setMessage(t('sell.photoMax'));
      return;
    }
    // useMutation.mutate does not reject to the caller — errors stay in onError (inline toast).
    upload.mutate(assets);
  };

  const canContinue = count >= MIN_PHOTOS;

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <SellProgress active="photos" />
        <AppText variant="title">
          {t('sell.photoCount')} · {count}/{MAX_PHOTOS}
        </AppText>
        <AppText muted>{t('sell.photoHint')}</AppText>
        <AppText variant="caption">{t('sell.photoTips')}</AppText>

        {!ready ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : !draftId ? (
          <View style={styles.gate}>
            <AppText muted>{t('sell.noDraft')}</AppText>
            <Button
              label={t('sell.details')}
              onPress={() => router.push(`/${locale}/sell/details` as `/`)}
            />
          </View>
        ) : query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <View style={styles.grid}>
            {photos.map((photo) => (
              <View key={photo.id} style={styles.slot}>
                <ApiMediaImage uri={photo.url} style={styles.thumb} contentFit="cover" />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('sell.removePhoto')}
                  style={styles.remove}
                  disabled={remove.isPending}
                  onPress={() => remove.mutate(photo.id)}
                >
                  <AppText variant="caption" style={{ color: colors.paper }}>
                    ✕
                  </AppText>
                </Pressable>
              </View>
            ))}
            {count < MAX_PHOTOS ? (
              <Pressable
                accessibilityRole="button"
                style={[styles.slot, styles.addSlot]}
                disabled={upload.isPending}
                onPress={() => void pickPhotos()}
              >
                {upload.isPending ? (
                  <ActivityIndicator color={colors.paper} />
                ) : (
                  <AppText variant="caption" style={{ color: colors.paper }}>
                    {t('sell.addPhotos')}
                  </AppText>
                )}
              </Pressable>
            ) : null}
          </View>
        )}

        {message ? <AppText muted>{message}</AppText> : null}
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        {!canContinue && draftId ? (
          <AppText variant="caption">{t('sell.photoMin')}</AppText>
        ) : null}

        <View style={styles.actions}>
          <Button
            label={t('sell.back')}
            variant="secondary"
            onPress={() => router.push(`/${locale}/sell/details` as `/`)}
          />
          <Button
            label={t('sell.continuePreview')}
            disabled={!draftId || !canContinue}
            onPress={() => router.push(`/${locale}/sell/preview` as `/`)}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: {
    width: 104,
    height: 104,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: colors.inkSoft,
    position: 'relative',
  },
  addSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  thumb: { width: '100%', height: '100%' },
  remove: {
    position: 'absolute',
    top: 4,
    end: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  gate: { gap: spacing.sm },
});
