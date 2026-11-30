import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';

/**
 * Append picker assets to multipart FormData under field `photos`.
 * Web prefers `asset.file`; native uses the classic RN FormData file shape.
 */
export function appendPhotosToFormData(formData: FormData, assets: ImagePickerAsset[]) {
  assets.forEach((asset, index) => {
    const name =
      asset.fileName ||
      `photo-${Date.now()}-${index}.${(asset.mimeType || 'image/jpeg').split('/')[1] || 'jpg'}`;
    const type = asset.mimeType || 'image/jpeg';

    if (Platform.OS === 'web' && asset.file) {
      formData.append('photos', asset.file, name);
      return;
    }

    // React Native FormData file descriptor
    formData.append('photos', {
      uri: asset.uri,
      name,
      type,
    } as unknown as Blob);
  });
}
