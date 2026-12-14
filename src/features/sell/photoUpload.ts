import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import {
  getApiBaseUrl,
  interpretApiResponse,
  toNetworkApiError,
} from '@/src/api/client';
import { normalizeVehicle } from '@/src/api/normalizeVehicle';
import { getToken } from '@/src/utils/tokenStorage';
import { ApiClientError, type Vehicle } from '@/src/types/api';
import {
  appendPhotosToFormData,
  prepareNativePhotos,
  type PreparedNativePhoto,
} from '@/src/features/sell/photoFormData';

async function authHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  const token = await getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Native-durable photo upload: cache-copied `file://` + expo-file-system uploadAsync
 * (OkHttp / NSURLSession multipart). Avoids RN `fetch`+FormData which still throws
 * `Network request failed` on many Android/iOS builds even after a cache copy.
 */
async function uploadOneNativePhoto(
  vehicleId: string,
  photo: PreparedNativePhoto,
): Promise<Vehicle> {
  const FileSystem = await import('expo-file-system/legacy');
  const url = `${getApiBaseUrl()}/vehicles/${vehicleId}/photos`;
  const headers = await authHeaders();

  let result: { status: number; body: string };
  try {
    result = await FileSystem.uploadAsync(url, photo.uri, {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: 'photos',
      mimeType: photo.type,
      sessionType: FileSystem.FileSystemSessionType.FOREGROUND,
      headers,
    });
  } catch (err) {
    throw toNetworkApiError(err);
  }

  const data = await interpretApiResponse<Vehicle>(result.status, result.body, {
    auth: true,
  });
  return normalizeVehicle(data);
}

async function uploadPhotosNative(
  vehicleId: string,
  assets: ImagePickerAsset[],
): Promise<Vehicle> {
  if (!assets.length) {
    throw new ApiClientError('No photos selected.', 400, null, 'photo_uri_missing');
  }

  const prepared = await prepareNativePhotos(assets);
  let last: Vehicle | null = null;
  for (const photo of prepared) {
    last = await uploadOneNativePhoto(vehicleId, photo);
  }
  if (!last) {
    throw new ApiClientError('Photo upload returned no data.', 0, null, 'network');
  }
  return last;
}

async function uploadPhotosWeb(
  vehicleId: string,
  assets: ImagePickerAsset[],
): Promise<Vehicle> {
  const { apiRequest } = await import('@/src/api/client');
  const formData = new FormData();
  await appendPhotosToFormData(formData, assets);
  const data = await apiRequest<Vehicle>(`/vehicles/${vehicleId}/photos`, {
    method: 'POST',
    formData,
    auth: true,
  });
  return normalizeVehicle(data);
}

/** Upload sell-flow picker assets for a draft vehicle (web FormData or native uploadAsync). */
export async function uploadVehiclePhotos(
  vehicleId: string,
  assets: ImagePickerAsset[],
): Promise<Vehicle> {
  if (Platform.OS === 'web') {
    return uploadPhotosWeb(vehicleId, assets);
  }
  return uploadPhotosNative(vehicleId, assets);
}
