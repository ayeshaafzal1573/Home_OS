import { prisma } from '../config/prisma';
import type { DevicePlatform, Prisma } from '@prisma/client';

export const deviceRepository = {
  findByToken: (fcmToken: string) =>
    prisma.userDevice.findUnique({ where: { fcmToken } }),

  upsert: (userId: string, fcmToken: string, platform: DevicePlatform) =>
    prisma.userDevice.upsert({
      where: { fcmToken },
      create: { userId, fcmToken, platform },
      update: { userId, platform, lastSeenAt: new Date() },
    }),

  findTokensByUser: (userId: string) =>
    prisma.userDevice.findMany({
      where: { userId },
      select: { fcmToken: true },
    }),

  findTokensByUsers: (userIds: string[]) =>
    prisma.userDevice.findMany({
      where: { userId: { in: userIds } },
      select: { fcmToken: true, userId: true },
    }),

  findDevicesByUser: (userId: string) =>
    prisma.userDevice.findMany({
      where: { userId },
      orderBy: { lastSeenAt: 'desc' },
    }),

  deleteByToken: (fcmToken: string) =>
    prisma.userDevice.delete({ where: { fcmToken } }).catch(() => {}),

  deleteByTokens: (tokens: string[]) =>
    prisma.userDevice.deleteMany({ where: { fcmToken: { in: tokens } } }),

  deleteByUser: (userId: string) =>
    prisma.userDevice.deleteMany({ where: { userId } }),

  updateLastSeen: (fcmToken: string) =>
    prisma.userDevice.updateMany({
      where: { fcmToken },
      data: { lastSeenAt: new Date() },
    }),
};
