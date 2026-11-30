import { apiRequest } from './client';
import type { ChatConversation, ChatMessage, ChatThread } from '@/src/types/api';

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
  return apiRequest<ChatThread>(`/chat/${id}`, {
    auth: true,
  });
}

export function sendMessage(id: string, text: string) {
  return apiRequest<ChatMessage>(`/chat/${id}/messages`, {
    method: 'POST',
    body: { body: text },
    auth: true,
  });
}

export function markRead(id: string) {
  return apiRequest<null>(`/chat/${id}/read`, { method: 'POST', auth: true });
}
