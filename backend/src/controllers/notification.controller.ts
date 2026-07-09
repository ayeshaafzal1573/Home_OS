import { Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import type { AuthRequest } from '../middlewares/authenticate';

export const notificationController = {
  updatePushToken: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    await authService.updatePushToken(req.user!.userId, token);
    sendSuccess(res, null, 'Push token updated');
  }),
};