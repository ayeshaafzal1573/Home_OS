import { prisma } from '../config/prisma';
import type { NotificationType, Prisma } from '@prisma/client';

interface CreateNotificationData {
  householdId: string;
  userId?: string;
  type: NotificationType;
  title: string;
  body?: string;
  data?: Record<string, unknown>;
}

export const notificationRepository = {
  findAll: (householdId: string, userId: string, skip: number, limit: number) =>
    prisma.notification.findMany({
      where: {
        householdId,
        OR: [
          { userId: null },
          { userId },
        ],
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),

  count: (householdId: string, userId: string) =>
    prisma.notification.count({
      where: {
        householdId,
        OR: [
          { userId: null },
          { userId },
        ],
      },
    }),

  countUnread: (householdId: string, userId: string) =>
    prisma.notification.count({
      where: {
        householdId,
        read: false,
        OR: [
          { userId: null },
          { userId },
        ],
      },
    }),

  findById: (id: string, householdId: string) =>
    prisma.notification.findFirst({
      where: { id, householdId },
    }),

  create: (data: CreateNotificationData) =>
    prisma.notification.create({
      data: {
        householdId: data.householdId,
        userId: data.userId,
        type: data.type,
        title: data.title,
        body: data.body,
        data: data.data ? JSON.parse(JSON.stringify(data.data)) : undefined,
      },
    }),

  createMany: (data: CreateNotificationData[]) =>
    prisma.notification.createMany({
      data: data.map((n) => ({
        householdId: n.householdId,
        userId: n.userId,
        type: n.type,
        title: n.title,
        body: n.body,
        data: n.data ? JSON.parse(JSON.stringify(n.data)) : undefined,
      })),
    }),

  markAsRead: (id: string, householdId: string) =>
    prisma.notification.updateMany({
      where: { id, householdId },
      data: { read: true },
    }),

  markAllAsRead: (householdId: string, userId: string) =>
    prisma.notification.updateMany({
      where: {
        householdId,
        read: false,
        OR: [
          { userId: null },
          { userId },
        ],
      },
      data: { read: true },
    }),

  deleteOld: (days: number) =>
    prisma.notification.deleteMany({
      where: {
        createdAt: { lt: new Date(Date.now() - days * 24 * 60 * 60 * 1000) },
      },
    }),
};
