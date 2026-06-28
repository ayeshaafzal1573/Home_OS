import { prisma } from '../config/prisma';
import { BillStatus, Prisma } from '@prisma/client';

export const billRepository = {
  findAll: (householdId: string, skip = 0, take = 20) =>
    prisma.bill.findMany({
      where: { householdId },
      orderBy: { dueDate: 'asc' },
      skip,
      take,
    }),

  count: (householdId: string) =>
    prisma.bill.count({ where: { householdId } }),

  findById: (id: string, householdId: string) =>
    prisma.bill.findFirst({ where: { id, householdId } }),

  create: (data: Prisma.BillUncheckedCreateInput) =>
    prisma.bill.create({ data }),

  update: (id: string, data: Prisma.BillUncheckedUpdateInput) =>
    prisma.bill.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.bill.delete({ where: { id } }),

  upcoming: (householdId: string, days = 7) =>
    prisma.bill.findMany({
      where: {
        householdId,
        status: 'PENDING',
        dueDate: {
          gte: new Date(),
          lte: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        },
      },
      orderBy: { dueDate: 'asc' },
    }),

  overdue: (householdId: string) =>
    prisma.bill.findMany({
      where: { householdId, status: 'PENDING', dueDate: { lt: new Date() } },
    }),

  markOverdue: () =>
    prisma.bill.updateMany({
      where: { status: 'PENDING', dueDate: { lt: new Date() } },
      data: { status: BillStatus.OVERDUE },
    }),
};
