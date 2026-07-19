import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { userRepository, refreshTokenRepository } from '../repositories/user.repository';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { ConflictError, UnauthorizedError, NotFoundError, AppError } from '../utils/errors';
import { env } from '../config/env';
import { emailService } from './email.service';
import { prisma } from '../config/prisma';

export const authService = {
  register: async (name: string, email: string, password: string) => {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new ConflictError('An account with this email already exists');

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await userRepository.create({ name, email, password: hashedPassword });

    // Auto-create household and membership
    const household = await prisma.household.create({
      data: {
        name: `${name}'s Home`,
        ownerId: user.id,
        members: {
          create: { userId: user.id, role: 'OWNER' },
        },
      },
    });

    // Seed default expense categories
    const defaultCategories = [
      { name: 'Electricity', icon: '⚡', isDefault: true },
      { name: 'Gas', icon: '🔥', isDefault: true },
      { name: 'Internet', icon: '🌐', isDefault: true },
      { name: 'Water', icon: '💧', isDefault: true },
      { name: 'Groceries', icon: '🛒', isDefault: true },
      { name: 'Medical', icon: '🏥', isDefault: true },
      { name: 'Education', icon: '📚', isDefault: true },
      { name: 'Transport', icon: '🚗', isDefault: true },
      { name: 'Entertainment', icon: '🎬', isDefault: true },
      { name: 'Maintenance', icon: '🔧', isDefault: true },
    ];
    await prisma.expenseCategory.createMany({
      data: defaultCategories.map((c) => ({ ...c, householdId: household.id })),
    });

    const payload = { userId: user.id, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await refreshTokenRepository.create({
      token: refreshToken,
      expiresAt,
      user: { connect: { id: user.id } },
    });

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, accessToken, refreshToken };
  },

  login: async (email: string, password: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedError('Invalid email or password');

    const payload = { userId: user.id, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await refreshTokenRepository.create({
      token: refreshToken,
      expiresAt,
      user: { connect: { id: user.id } },
    });

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, accessToken, refreshToken };
  },

  refresh: async (token: string) => {
    const stored = await refreshTokenRepository.findByToken(token);
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const payload = verifyRefreshToken(token);
    const accessToken = signAccessToken({ userId: payload.userId, email: payload.email });
    return { accessToken };
  },

  logout: async (token: string) => {
    await refreshTokenRepository.deleteByToken(token).catch(() => {});
  },

  generateOTP: (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },

  forgotPassword: async (email: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) return;

    const otp = authService.generateOTP();
    const resetTokenExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await userRepository.update(user.id, { resetToken: otp, resetTokenExpiry });

    await emailService.sendOTP(email, otp);
  },

  verifyOTP: async (email: string, otp: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user || !user.resetToken || !user.resetTokenExpiry) {
      throw new AppError('No OTP requested for this email', 400);
    }
    if (user.resetTokenExpiry < new Date()) {
      throw new AppError('OTP has expired', 400);
    }
    if (user.resetToken !== otp) {
      throw new AppError('Invalid OTP', 400);
    }
    return { verified: true };
  },

  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user || !user.resetToken || !user.resetTokenExpiry) {
      throw new AppError('No password reset requested', 400);
    }
    if (user.resetTokenExpiry < new Date()) {
      throw new AppError('OTP has expired', 400);
    }
    if (user.resetToken !== otp) {
      throw new AppError('Invalid OTP', 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await userRepository.update(user.id, {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null,
    });

    await refreshTokenRepository.deleteAllByUser(user.id);
  },

  me: async (userId: string) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  changePassword: async (userId: string, currentPassword: string, newPassword: string) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw new UnauthorizedError('Current password is incorrect');

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await userRepository.update(user.id, { password: hashedPassword });

    await refreshTokenRepository.deleteAllByUser(user.id);
  },

  updateProfile: async (userId: string, data: { name?: string; email?: string; phone?: string; houseNo?: string; avatar?: string; monthlyBudget?: number }) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findByEmail(data.email);
      if (existing) throw new ConflictError('Email already in use');
    }

    const updated = await userRepository.update(userId, data);
    const { password: _, ...userWithoutPassword } = updated;
    return userWithoutPassword;
  },

  updatePushToken: async (userId: string, fcmToken: string) => {
    await userRepository.updateFcmToken(userId, fcmToken);
  },
};
