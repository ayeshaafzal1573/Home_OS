import { notificationRepository } from '../repositories/notification.repository';
import { deviceRepository } from '../repositories/device.repository';
import { firebaseService } from './firebase.service';
import { logger } from '../utils/logger';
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

const buildFcmData = (
  type: NotificationType,
  data?: Record<string, unknown>,
): Record<string, string> => {
  const fcmData: Record<string, string> = { type };

  if (data) {
    if (data.screen) fcmData.screen = String(data.screen);
    if (data.billId) fcmData.billId = String(data.billId);
    if (data.taskId) fcmData.taskId = String(data.taskId);
    if (data.householdId) fcmData.householdId = String(data.householdId);
  }

  return fcmData;
};

const sendPushToTokens = async (
  tokens: string[],
  title: string,
  body: string | undefined,
  fcmData: Record<string, string>,
  notificationId?: string,
) => {
  if (!firebaseService.isConfigured() || tokens.length === 0) return;

  const payload = { title, body: body || '', data: fcmData };
  const result = await firebaseService.sendMulticast(tokens, payload);

  logger.info(
    `FCM: sent=${result.successCount} failed=${result.failureCount} total=${tokens.length}`,
  );

  if (result.failedTokens.length > 0) {
    logger.warn(`FCM: removing ${result.failedTokens.length} invalid token(s)`);
    await deviceRepository.deleteByTokens(result.failedTokens);
  }
};

const sendPushToUser = async (
  userId: string,
  title: string,
  body: string | undefined,
  fcmData: Record<string, string>,
) => {
  const devices = await deviceRepository.findTokensByUser(userId);
  const tokens = devices.map((d) => d.fcmToken);
  await sendPushToTokens(tokens, title, body, fcmData);
};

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
    const notification = await notificationRepository.create({
      householdId,
      type,
      title,
      body,
      data,
    });
    logger.info(`Notification created: ${type} for household ${householdId}`);

    try {
      const householdData = { ...data, householdId };
      const fcmData = buildFcmData(type, householdData);
      const devices = await deviceRepository.findTokensByUsers(
        await getHouseholdMemberIds(householdId),
      );

      if (devices.length > 0) {
        const tokens = devices.map((d) => d.fcmToken);
        const uniqueTokens = [...new Set(tokens)];
        await sendPushToTokens(uniqueTokens, title, body, fcmData, notification.id);
      }
    } catch (error) {
      logger.error('Failed to send household push notification:', error);
    }

    return notification;
  },

  notifyUser: async (
    householdId: string,
    userId: string,
    type: NotificationType,
    title: string,
    body?: string,
    data?: Record<string, unknown>,
  ) => {
    const notification = await notificationRepository.create({
      householdId,
      userId,
      type,
      title,
      body,
      data,
    });
    logger.info(`Notification created: ${type} for user ${userId}`);

    try {
      const userData = { ...data, householdId };
      const fcmData = buildFcmData(type, userData);
      await sendPushToUser(userId, title, body, fcmData);
    } catch (error) {
      logger.error('Failed to send user push notification:', error);
    }

    return notification;
  },
};

async function getHouseholdMemberIds(householdId: string): Promise<string[]> {
  const { prisma } = await import('../config/prisma');
  const members = await prisma.householdMember.findMany({
    where: { householdId },
    select: { userId: true },
  });
  return members.map((m) => m.userId);
}
