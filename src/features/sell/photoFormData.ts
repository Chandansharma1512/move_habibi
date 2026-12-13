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
 * Normalize picker URIs for React Native multipart upload (iOS + Android).
 *
 * RN `FormData` + `fetch` throws `TypeError: Network request failed` for:
 * - Android `content://` / SAF URIs
 * - iOS `ph://` / `assets-library://` URIs
 * - iOS Simulator `file://` ImagePicker temp paths (NSURL request-token / handler failures)
 *
 * Always copy into the app cache so the upload body uses a stable `file://` we own.
 * (Skipping copy for existing `file://` left the iOS simulator case broken.)
 */
async function resolveNativeUploadUri(
  asset: ImagePickerAsset,
  index: number,
  fileName: string,
): Promise<{ uri: string; name: string; type: string }> {
  const uri = asset.uri?.trim();
  if (!uri) {
    throw new ApiClientError(
      'Selected photo is missing a file path. Try picking the image again.',
      0,
      null,
      'photo_uri_missing',
    );
  }

  // Prefer a concrete image/* MIME — Android/iOS FormData is picky about bare "image".
  let type = asset.mimeType || 'image/jpeg';
  if (type === 'image' || type === 'image/') type = 'image/jpeg';
  if (type === 'image/jpg') type = 'image/jpeg';

  // HEIC from Photos often fails server-side / multipart; keep jpeg name+type after copy when needed.
  let name = fileName;
  if (/\.heic$/i.test(name) || /\.heif$/i.test(name) || /image\/hei/i.test(type)) {
    name = name.replace(/\.hei[cf]$/i, '.jpg');
    if (!/\.jpe?g$/i.test(name)) name = `${name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`;
    type = 'image/jpeg';
  }

  try {
    const FileSystem = await import('expo-file-system/legacy');
    const cacheDir = FileSystem.cacheDirectory;
    if (!cacheDir) {
      return { uri, name, type };
    }
    const safeName = name.replace(/[^\w.\-]+/g, '_');
    const dest = `${cacheDir}sell-upload-${Date.now()}-${index}-${safeName}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return { uri: dest, name, type };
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
 * Native always copies into cache first (iOS simulator + Android), then appends
 * the classic RN FormData file descriptor.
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

    const prepared = await resolveNativeUploadUri(asset, index, name);
    formData.append('photos', {
      uri: prepared.uri,
      name: prepared.name,
      type: prepared.type,
    } as unknown as Blob);
  }
}
