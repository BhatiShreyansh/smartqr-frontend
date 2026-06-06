import api from './axios.config';
import { ApiResponse, PaginatedResponse } from '../types/api.types';

export interface Notification {
  _id: string;
  shopId: string;
  type: 'low_stock' | 'payment_due' | 'daily_report' | 'order' | 'system';
  title: string;
  message: string;
  isRead: boolean;
  data?: Record<string, unknown>;
  createdAt: string;
}

export const notificationApi = {
  getNotifications: (params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }) => api.get<PaginatedResponse<Notification>>('/notifications', { params }),

  getUnreadCount: () =>
    api.get<ApiResponse<{ count: number }>>('/notifications/unread-count'),

  markRead: (id: string) =>
    api.patch<ApiResponse<Notification>>(`/notifications/${id}/read`),

  markAllRead: () =>
    api.patch<ApiResponse<{ updated: number }>>('/notifications/mark-all-read'),

  deleteNotification: (id: string) =>
    api.delete<ApiResponse<null>>(`/notifications/${id}`),

  clearAll: () =>
    api.delete<ApiResponse<null>>('/notifications/clear-all'),

  updateFCMToken: (token: string) =>
    api.post<ApiResponse<null>>('/notifications/fcm-token', { token }),
};
