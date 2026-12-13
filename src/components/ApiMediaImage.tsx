import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageContentFit, type ImageStyle } from 'expo-image';
import { getApiOrigin } from '@/src/api/normalizeVehicle';
import { colors } from '@/src/theme/tokens';

type Props = {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
  contentFit?: ImageContentFit;
  recyclingKey?: string;
};

/**
 * Hostinger serves `/uploads/...` with `Cross-Origin-Resource-Policy: same-origin`,
 * so cross-origin `<img>` / expo-image loads from localhost (and production web)
 * fail with ERR_BLOCKED_BY_RESPONSE — blank thumbnails even after a successful upload.
 * CORS fetch still works (ACAO *), so on web we load via fetch → blob URL.
 */
function needsBlobBridge(uri: string): boolean {
  if (Platform.OS !== 'web') return false;
  if (uri.startsWith('blob:') || uri.startsWith('data:')) return false;
  try {
    const origin = getApiOrigin();
    if (!origin) return /\/uploads\//i.test(uri);
    return uri.startsWith(origin) || uri.includes('/uploads/');
  } catch {
    return /\/uploads\//i.test(uri);
  }
}

export function ApiMediaImage({
  uri,
  style,
  contentFit = 'cover',
  recyclingKey,
}: Props) {
  // Do not seed state with the remote URL on web — that one paint triggers a
  // CORP-blocked <img> request (ERR_BLOCKED_BY_RESPONSE) before the blob bridge runs.
  const [displayUri, setDisplayUri] = useState<string | null>(() => {
    if (!uri) return null;
    return needsBlobBridge(uri) ? null : uri;
  });

  useEffect(() => {
    if (!uri) {
      setDisplayUri(null);
      return;
    }

    if (!needsBlobBridge(uri)) {
      setDisplayUri(uri);
      return;
    }

    setDisplayUri(null);
    let cancelled = false;
    let objectUrl: string | null = null;

    void (async () => {
      try {
        const response = await fetch(uri);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) setDisplayUri(objectUrl);
      } catch {
        if (!cancelled) setDisplayUri(null);
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [uri]);

  if (!displayUri) {
    return <View style={[styles.placeholder, style as StyleProp<ViewStyle>]} />;
  }

  return (
    <Image
      source={{ uri: displayUri }}
      style={style}
      contentFit={contentFit}
      recyclingKey={recyclingKey ?? uri ?? undefined}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.inkSoft,
  },
});
