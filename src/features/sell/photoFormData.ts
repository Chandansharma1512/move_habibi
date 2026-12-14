import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { ApiClientError } from '@/src/types/api';

/** Matches Hostinger Multer limit (`File too large (max 8MB per image)`). */
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

export type PreparedNativePhoto = {
  uri: string;
  name: string;
  type: string;
};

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

function ensureFileUri(uri: string): string {
  const trimmed = uri.trim();
  if (
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('ph://') ||
    trimmed.startsWith('assets-library://')
  ) {
    return trimmed;
  }
  // Absolute paths from some native APIs need an explicit file scheme for uploads.
  if (trimmed.startsWith('/')) return `file://${trimmed}`;
  return trimmed;
}

/**
 * Normalize picker URIs for React Native multipart upload (iOS + Android).
 *
 * RN `FormData` + `fetch` throws `TypeError: Network request failed` for:
 * - Android `content://` / SAF URIs
 * - iOS `ph://` / `assets-library://` URIs
 * - iOS Simulator `file://` ImagePicker temp paths (NSURL request-token / handler failures)
 * - and, on some Android devices, even after a cache copy when still going through RN fetch FormData
 *
 * Always copy into the app cache so the upload body uses a stable `file://` we own,
 * then prefer `FileSystem.uploadAsync` (native OkHttp / NSURLSession) over RN fetch.
 */
export async function prepareNativePhoto(
  asset: ImagePickerAsset,
  index: number,
): Promise<PreparedNativePhoto> {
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

  let name = buildFileName(asset, index, type);
  // HEIC from Photos often fails server-side / multipart; keep jpeg name+type after copy when needed.
  if (/\.heic$/i.test(name) || /\.heif$/i.test(name) || /image\/hei/i.test(type)) {
    name = name.replace(/\.hei[cf]$/i, '.jpg');
    if (!/\.jpe?g$/i.test(name)) name = `${name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`;
    type = 'image/jpeg';
  }

  if (typeof asset.fileSize === 'number' && asset.fileSize > MAX_PHOTO_BYTES) {
    throw new ApiClientError(
      `Photo is too large (max 8MB per image). Compress it or choose a smaller file.`,
      400,
      null,
      'file_too_large',
    );
  }

  try {
    const FileSystem = await import('expo-file-system/legacy');
    const cacheDir = FileSystem.cacheDirectory;
    if (!cacheDir) {
      throw new Error('cache directory unavailable');
    }
    const safeName = name.replace(/[^\w.\-]+/g, '_');
    const dest = `${cacheDir}sell-upload-${Date.now()}-${index}-${safeName}`;
    await FileSystem.copyAsync({ from: uri, to: dest });

    const preparedUri = ensureFileUri(dest);
    const info = await FileSystem.getInfoAsync(preparedUri);
    if (!info.exists || info.isDirectory) {
      throw new Error('copied photo missing from cache');
    }
    if (typeof info.size === 'number') {
      if (info.size <= 0) {
        throw new Error('copied photo is empty');
      }
      if (info.size > MAX_PHOTO_BYTES) {
        throw new ApiClientError(
          `Photo is too large (max 8MB per image). Compress it or choose a smaller file.`,
          400,
          null,
          'file_too_large',
        );
      }
    }

    return { uri: preparedUri, name: safeName, type };
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    const detail = err instanceof Error ? err.message : 'copy failed';
    throw new ApiClientError(
      `Could not prepare photo for upload (${detail}). Try another image.`,
      0,
      null,
      'photo_prepare_failed',
    );
  }
}

export async function prepareNativePhotos(
  assets: ImagePickerAsset[],
): Promise<PreparedNativePhoto[]> {
  const prepared: PreparedNativePhoto[] = [];
  for (let index = 0; index < assets.length; index += 1) {
    prepared.push(await prepareNativePhoto(assets[index], index));
  }
  return prepared;
}

/**
 * Append picker assets to multipart FormData under field `photos`.
 * Web prefers `asset.file`; falls back to fetching the URI as a Blob.
 * Native callers should use `uploadPhotosNative` (uploadAsync) instead of FormData+fetch.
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

    // Native FormData path kept as a last-resort fallback for tests / unusual hosts.
    const prepared = await prepareNativePhoto(asset, index);
    formData.append('photos', {
      uri: prepared.uri,
      name: prepared.name,
      type: prepared.type,
    } as unknown as Blob);
  }
}
