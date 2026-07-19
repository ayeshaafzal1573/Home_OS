import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';
import type { AuthRequest } from '../middlewares/authenticate';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    const result = await authService.register(name, email, password);
    sendCreated(res, result, 'Account created successfully');
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    sendSuccess(res, result, 'Login successful');
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    sendSuccess(res, result, 'Token refreshed');
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken);
    sendSuccess(res, null, 'Logged out successfully');
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    await authService.forgotPassword(email);
    sendSuccess(res, null, 'If that email exists, an OTP has been sent');
  }),

  verifyOTP: asyncHandler(async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    await authService.verifyOTP(email, otp);
    sendSuccess(res, null, 'OTP verified');
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const { email, otp, password } = req.body;
    await authService.resetPassword(email, otp, password);
    sendSuccess(res, null, 'Password reset successfully');
  }),

  me: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await authService.me(req.user!.userId);
    sendSuccess(res, user);
  }),

  changePassword: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user!.userId, currentPassword, newPassword);
    sendSuccess(res, null, 'Password changed successfully');
  }),

  updateProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, email, phone, houseNo, monthlyBudget } = req.body;
    const user = await authService.updateProfile(req.user!.userId, { name, email, phone, houseNo, monthlyBudget });
    sendSuccess(res, user, 'Profile updated');
  }),

  uploadAvatar: asyncHandler(async (req: AuthRequest, res: Response) => {
    const file = req.file as any;
    if (!file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const avatarUrl = file.path || file.location || `/uploads/${file.filename}`;
    const user = await authService.updateProfile(req.user!.userId, { avatar: avatarUrl });
    sendSuccess(res, user, 'Avatar updated');
  }),
};
