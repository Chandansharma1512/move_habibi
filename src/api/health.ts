import { getApiBaseUrl } from './client';
import type { HealthResponse } from '@/src/types/api';

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch(`${getApiBaseUrl()}/health`);
  return (await response.json()) as HealthResponse;
}
