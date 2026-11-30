import { apiRequest } from './client';
import type { ChatConversation } from '@/src/types/api';

export function listConversations() {
  return apiRequest<ChatConversation[]>('/chat', { auth: true });
}

export function startConversation(body: { vehicle_id: string; message?: string }) {
  return apiRequest<ChatConversation>('/chat', {
    method: 'POST',
    body,
    auth: true,
  });
}

export function getConversation(id: string) {
  return apiRequest<ChatConversation & { messages?: unknown[] }>(`/chat/${id}`, {
    auth: true,
  });
}

export function sendMessage(id: string, message: string) {
  return apiRequest<unknown>(`/chat/${id}/messages`, {
    method: 'POST',
    body: { message },
    auth: true,
  });
}

export function markRead(id: string) {
  return apiRequest<null>(`/chat/${id}/read`, { method: 'POST', auth: true });
}
