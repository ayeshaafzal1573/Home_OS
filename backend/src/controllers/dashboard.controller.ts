import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { dashboardService } from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

export const dashboardController = {
  getSummary: asyncHandler(async (req: AuthRequest, res: Response) => {
    const member = await prisma.householdMember.findFirst({ where: { userId: req.user!.userId } });
    if (!member) throw new NotFoundError('Household');
    const summary = await dashboardService.getSummary(member.householdId, req.user!.userId);
    sendSuccess(res, summary);
  }),
};
