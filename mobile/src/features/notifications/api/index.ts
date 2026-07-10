import api from '../../../services/api';
import type { ApiResponse, Notification } from '../../../types';

export const notificationApi = {
  getAll: (page = 1, limit = 20) =>
    api.get<ApiResponse<Notification[]>>('/notifications', { params: { page, limit } }).then((r) => ({
      notifications: r.data.data!,
      meta: r.data.meta!,
    })),

  getUnreadCount: () =>
    api.get<ApiResponse<{ count: number }>>('/notifications/unread-count').then((r) => r.data.data!.count),

  markAsRead: (id: string) =>
    api.patch(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.patch('/notifications/read-all'),
};
