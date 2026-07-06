import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export const expenseRepository = {
  findAll: (householdId: string, skip = 0, take = 20) =>
    prisma.expense.findMany({
      where: { householdId },
      include: {
        category: true,
        paidBy: { select: { id: true, name: true, avatar: true } },
        createdBy: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { expenseDate: 'desc' },
      skip,
      take,
    }),

  count: (householdId: string) =>
    prisma.expense.count({ where: { householdId } }),

  findById: (id: string, householdId: string) =>
    prisma.expense.findFirst({
      where: { id, householdId },
      include: { category: true, paidBy: { select: { id: true, name: true, avatar: true } } },
    }),

  create: (data: Prisma.ExpenseUncheckedCreateInput) =>
    prisma.expense.create({
      data,
      include: { category: true, paidBy: { select: { id: true, name: true, avatar: true } } },
    }),

  update: (id: string, data: Prisma.ExpenseUncheckedUpdateInput) =>
    prisma.expense.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.expense.delete({ where: { id } }),

  monthlyTotal: (householdId: string, year: number, month: number) =>
    prisma.expense.aggregate({
      where: {
        householdId,
        expenseDate: {
          gte: new Date(year, month - 1, 1),
          lt: new Date(year, month, 1),
        },
      },
      _sum: { amount: true },
    }),

  recentExpenses: (householdId: string, limit = 5) =>
    prisma.expense.findMany({
      where: { householdId },
      include: { category: true, paidBy: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    }),

  monthlyByCategory: (householdId: string, year: number, month: number) =>
    prisma.expense.findMany({
      where: {
        householdId,
        expenseDate: {
          gte: new Date(year, month - 1, 1),
          lt: new Date(year, month, 1),
        },
      },
      include: { category: true },
    }),
};
