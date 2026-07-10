import { notificationRepository } from '../repositories/notification.repository';
import { NotFoundError } from '../utils/errors';
import type { NotificationType } from '@prisma/client';

interface CreateNotificationParams {
  householdId: string;
  userId?: string;
  type: NotificationType;
  title: string;
  body?: string;
  data?: Record<string, unknown>;
}

export const notificationService = {
  getAll: async (householdId: string, userId: string, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      notificationRepository.findAll(householdId, userId, skip, limit),
      notificationRepository.count(householdId, userId),
    ]);
    return { notifications, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  getUnreadCount: async (householdId: string, userId: string) => {
    return notificationRepository.countUnread(householdId, userId);
  },

  markAsRead: async (id: string, householdId: string) => {
    const result = await notificationRepository.markAsRead(id, householdId);
    if (result.count === 0) throw new NotFoundError('Notification');
    return { success: true };
  },

  markAllAsRead: async (householdId: string, userId: string) => {
    await notificationRepository.markAllAsRead(householdId, userId);
    return { success: true };
  },

  create: async (params: CreateNotificationParams) => {
    return notificationRepository.create(params);
  },

  createMultiple: async (params: CreateNotificationParams[]) => {
    if (params.length === 0) return [];
    return notificationRepository.createMany(params);
  },

  notifyHousehold: async (
    householdId: string,
    type: NotificationType,
    title: string,
    body?: string,
    data?: Record<string, unknown>,
  ) => {
    return notificationRepository.create({ householdId, type, title, body, data });
  },

  notifyUser: async (
    householdId: string,
    userId: string,
    type: NotificationType,
    title: string,
    body?: string,
    data?: Record<string, unknown>,
  ) => {
    return notificationRepository.create({ householdId, userId, type, title, body, data });
  },
};
