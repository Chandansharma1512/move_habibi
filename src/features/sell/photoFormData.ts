import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';

/**
 * Append picker assets to multipart FormData under field `photos`.
 * Web prefers `asset.file`; falls back to fetching the URI as a Blob.
 * Native uses the classic RN FormData file shape.
 */
export async function appendPhotosToFormData(
  formData: FormData,
  assets: ImagePickerAsset[],
) {
  for (let index = 0; index < assets.length; index += 1) {
    const asset = assets[index];
    const name =
      asset.fileName ||
      `photo-${Date.now()}-${index}.${(asset.mimeType || 'image/jpeg').split('/')[1] || 'jpg'}`;
    const type = asset.mimeType || 'image/jpeg';

    if (Platform.OS === 'web') {
      if (asset.file) {
        formData.append('photos', asset.file, name);
        continue;
      }
      if (asset.uri) {
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const file =
          typeof File !== 'undefined'
            ? new File([blob], name, { type: blob.type || type })
            : blob;
        formData.append('photos', file, name);
        continue;
      }
      continue;
    }

    // React Native FormData file descriptor
    formData.append('photos', {
      uri: asset.uri,
      name,
      type,
    } as unknown as Blob);
  }
}
