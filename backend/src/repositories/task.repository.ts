import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export const taskRepository = {
  findAll: (householdId: string, skip = 0, take = 20) =>
    prisma.task.findMany({
      where: { householdId },
      include: {
        assignedTo: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),

  count: (householdId: string) =>
    prisma.task.count({ where: { householdId } }),

  findById: (id: string, householdId: string) =>
    prisma.task.findFirst({
      where: { id, householdId },
      include: { assignedTo: { select: { id: true, name: true, avatar: true } } },
    }),

  create: (data: Prisma.TaskUncheckedCreateInput) =>
    prisma.task.create({
      data,
      include: { assignedTo: { select: { id: true, name: true, avatar: true } } },
    }),

  update: (id: string, data: Prisma.TaskUncheckedUpdateInput) =>
    prisma.task.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.task.delete({ where: { id } }),

  pendingCount: (householdId: string) =>
    prisma.task.count({ where: { householdId, status: { not: 'DONE' } } }),

  pendingTasks: (householdId: string, limit = 10) =>
    prisma.task.findMany({
      where: { householdId, status: { not: 'DONE' } },
      include: {
        assignedTo: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { dueDate: 'asc' },
      take: limit,
    }),
};
