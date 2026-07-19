import { Response } from 'express';
import { notificationService } from '../services/notification.service';
import { deviceRepository } from '../repositories/device.repository';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';
import type { AuthRequest } from '../middlewares/authenticate';
import type { DevicePlatform } from '@prisma/client';

const getHouseholdId = async (userId: string): Promise<string> => {
  const member = await prisma.householdMember.findFirst({ where: { userId } });
  if (!member) throw new NotFoundError('Household');
  return member.householdId;
};

export const notificationController = {
  registerDevice: asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { token, platform } = req.body;
    const device = await deviceRepository.upsert(userId, token, platform as DevicePlatform);
    sendSuccess(res, { deviceId: device.id }, 'Device registered successfully', 201);
  }),

  unregisterDevice: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    await deviceRepository.deleteByToken(token);
    sendSuccess(res, null, 'Device unregistered successfully');
  }),

  updateToken: asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { oldToken, newToken, platform } = req.body;
    await deviceRepository.deleteByToken(oldToken);
    const device = await deviceRepository.upsert(userId, newToken, platform as DevicePlatform);
    sendSuccess(res, { deviceId: device.id }, 'Token updated successfully');
  }),

  updatePushToken: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    await deviceRepository.upsert(req.user!.userId, token, 'android');
    sendSuccess(res, null, 'Push token updated');
  }),

  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const householdId = await getHouseholdId(userId);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await notificationService.getAll(householdId, userId, page, limit);
    sendSuccess(res, result.notifications, 'Notifications fetched', 200, {
      total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages,
    });
  }),

  getUnreadCount: asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const householdId = await getHouseholdId(userId);
    const count = await notificationService.getUnreadCount(householdId, userId);
    sendSuccess(res, { count });
  }),

  markAsRead: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    await notificationService.markAsRead(req.params.id, householdId);
    sendSuccess(res, null, 'Notification marked as read');
  }),

  markAllAsRead: asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const householdId = await getHouseholdId(userId);
    await notificationService.markAllAsRead(householdId, userId);
    sendSuccess(res, null, 'All notifications marked as read');
  }),
};
