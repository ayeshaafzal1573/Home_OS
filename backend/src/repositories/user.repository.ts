import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export const userRepository = {
  findById: (id: string) =>
    prisma.user.findUnique({ where: { id } }),

  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email } }),

  create: (data: Prisma.UserCreateInput) =>
    prisma.user.create({ data }),

  update: (id: string, data: Prisma.UserUpdateInput) =>
    prisma.user.update({ where: { id }, data }),

  updateFcmToken: (id: string, fcmToken: string) =>
    prisma.user.update({ where: { id }, data: { fcmToken } }),

  findByResetToken: (resetToken: string) =>
    prisma.user.findFirst({ where: { resetToken } }),

  delete: (id: string) =>
    prisma.user.delete({ where: { id } }),
};

export const refreshTokenRepository = {
  create: (data: Prisma.RefreshTokenCreateInput) =>
    prisma.refreshToken.create({ data }),

  findByToken: (token: string) =>
    prisma.refreshToken.findUnique({ where: { token } }),

  deleteByToken: (token: string) =>
    prisma.refreshToken.delete({ where: { token } }),

  deleteAllByUser: (userId: string) =>
    prisma.refreshToken.deleteMany({ where: { userId } }),

  deleteExpired: () =>
    prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
};
