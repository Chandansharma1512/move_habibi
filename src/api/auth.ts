import { apiRequest } from './client';
import type { AuthPayload, LoginRequest, RegisterRequest, User } from '@/src/types/api';

export function register(body: RegisterRequest) {
  return apiRequest<AuthPayload>('/auth/register', { method: 'POST', body });
}

export function login(body: LoginRequest) {
  return apiRequest<AuthPayload>('/auth/login', { method: 'POST', body });
}

export function me() {
  return apiRequest<User>('/auth/me', { auth: true });
}

export function updateMe(body: Partial<User>) {
  return apiRequest<User>('/auth/me', { method: 'PATCH', body, auth: true });
}

export function changePassword(body: {
  current_password: string;
  new_password: string;
}) {
  return apiRequest<null>('/auth/change-password', {
    method: 'POST',
    body,
    auth: true,
  });
}
