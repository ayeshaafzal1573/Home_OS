import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { householdService } from '../services/household.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';
import { HouseholdRole } from '@prisma/client';

export const householdController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name } = req.body;
    const household = await householdService.create(req.user!.userId, name);
    sendCreated(res, household, 'Household created');
  }),

  get: asyncHandler(async (req: AuthRequest, res: Response) => {
    const household = await householdService.get(req.user!.userId);
    sendSuccess(res, household);
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name } = req.body;
    const household = await householdService.update(req.user!.userId, name);
    sendSuccess(res, household, 'Household updated');
  }),

  invite: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, role } = req.body;
    const member = await householdService.invite(req.user!.userId, email, role as HouseholdRole);
    sendCreated(res, member, 'Member invited successfully');
  }),

  removeMember: asyncHandler(async (req: AuthRequest, res: Response) => {
    await householdService.removeMember(req.user!.userId, req.params.memberId);
    sendSuccess(res, null, 'Member removed');
  }),

  acceptInvitation: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    await householdService.acceptInvitation(token, req.user!.userId);
    sendSuccess(res, null, 'Invitation accepted');
  }),
};
