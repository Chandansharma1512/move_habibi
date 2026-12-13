import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { ApiClientError } from '@/src/types/api';

/** Matches Hostinger Multer limit (`File too large (max 8MB per image)`). */
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

function extensionForMime(mime: string): string {
  const subtype = (mime.split('/')[1] || 'jpeg').toLowerCase();
  if (subtype === 'jpeg') return 'jpg';
  if (['jpg', 'png', 'webp', 'heic', 'heif', 'gif'].includes(subtype)) return subtype;
  return 'jpg';
}

function buildFileName(asset: ImagePickerAsset, index: number, mime: string): string {
  const fallback = `photo-${Date.now()}-${index}.${extensionForMime(mime)}`;
  const raw = asset.fileName?.trim();
  if (!raw) return fallback;
  // Avoid path separators / weird characters breaking multipart filenames on Android
  return raw.replace(/[^\w.\-()+ ]+/g, '_') || fallback;
}

/**
 * Android image-picker often returns `content://` (or similar) URIs. React Native's
 * FormData/fetch cannot read those and throws `TypeError: Network request failed`,
 * which the API client previously surfaced as a fake "internet" outage.
 * Copy into the app cache so upload always uses a `file://` path.
 */
async function resolveNativeUploadUri(
  asset: ImagePickerAsset,
  index: number,
  fileName: string,
): Promise<string> {
  const uri = asset.uri?.trim();
  if (!uri) {
    throw new ApiClientError(
      'Selected photo is missing a file path. Try picking the image again.',
      0,
      null,
      'photo_uri_missing',
    );
  }

  if (uri.startsWith('file://')) {
    return uri;
  }

  try {
    const FileSystem = await import('expo-file-system/legacy');
    const cacheDir = FileSystem.cacheDirectory;
    if (!cacheDir) {
      return uri;
    }
    const safeName = fileName.replace(/[^\w.\-]+/g, '_');
    const dest = `${cacheDir}sell-upload-${Date.now()}-${index}-${safeName}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'copy failed';
    throw new ApiClientError(
      `Could not prepare photo for upload (${detail}). Try another image.`,
      0,
      null,
      'photo_prepare_failed',
    );
  }
}

/**
 * Append picker assets to multipart FormData under field `photos`.
 * Web prefers `asset.file`; falls back to fetching the URI as a Blob.
 * Native copies non-file URIs into cache, then uses the RN FormData file shape.
 */
export async function appendPhotosToFormData(
  formData: FormData,
  assets: ImagePickerAsset[],
) {
  for (let index = 0; index < assets.length; index += 1) {
    const asset = assets[index];
    const type = asset.mimeType || 'image/jpeg';
    const name = buildFileName(asset, index, type);

    if (typeof asset.fileSize === 'number' && asset.fileSize > MAX_PHOTO_BYTES) {
      throw new ApiClientError(
        `Photo is too large (max 8MB per image). Compress it or choose a smaller file.`,
        400,
        null,
        'file_too_large',
      );
    }

    if (Platform.OS === 'web') {
      if (asset.file) {
        formData.append('photos', asset.file, name);
        continue;
      }
      if (asset.uri) {
        const response = await fetch(asset.uri);
        if (!response.ok) {
          throw new ApiClientError(
            'Could not read the selected photo in the browser. Try another image.',
            response.status,
            null,
            'photo_read_failed',
          );
        }
        const blob = await response.blob();
        if (blob.size > MAX_PHOTO_BYTES) {
          throw new ApiClientError(
            `Photo is too large (max 8MB per image). Compress it or choose a smaller file.`,
            400,
            null,
            'file_too_large',
          );
        }
        const file =
          typeof File !== 'undefined'
            ? new File([blob], name, { type: blob.type || type })
            : blob;
        formData.append('photos', file, name);
        continue;
      }
      throw new ApiClientError(
        'Selected photo could not be read. Try another image.',
        0,
        null,
        'photo_uri_missing',
      );
    }

    const uri = await resolveNativeUploadUri(asset, index, name);
    formData.append('photos', {
      uri,
      name,
      type,
    } as unknown as Blob);
  }
}
