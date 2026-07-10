import { Response } from 'express';
import { authService } from '../services/auth.service';
import { notificationService } from '../services/notification.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';
import type { AuthRequest } from '../middlewares/authenticate';

const getHouseholdId = async (userId: string): Promise<string> => {
  const member = await prisma.householdMember.findFirst({ where: { userId } });
  if (!member) throw new NotFoundError('Household');
  return member.householdId;
};

export const notificationController = {
  updatePushToken: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    await authService.updatePushToken(req.user!.userId, token);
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
