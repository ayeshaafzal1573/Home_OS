import { expenseRepository } from '../repositories/expense.repository';
import { NotFoundError } from '../utils/errors';
import { prisma } from '../config/prisma';
import { PAGINATION_DEFAULTS } from '../config/constants';
import { notificationService } from './notification.service';

export const expenseService = {
  getAll: async (householdId: string, page = 1, limit = PAGINATION_DEFAULTS.LIMIT) => {
    const skip = (page - 1) * limit;
    const [expenses, total] = await Promise.all([
      expenseRepository.findAll(householdId, skip, limit),
      expenseRepository.count(householdId),
    ]);
    return { expenses, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  getById: async (id: string, householdId: string) => {
    const expense = await expenseRepository.findById(id, householdId);
    if (!expense) throw new NotFoundError('Expense');
    return expense;
  },

  create: async (householdId: string, createdById: string, data: {
    categoryId: string;
    amount: number;
    description: string;
    expenseDate: string;
    paidById: string;
    receipt?: string;
  }) => {
    const expense = await expenseRepository.create({
      householdId,
      createdById,
      categoryId: data.categoryId,
      amount: data.amount,
      description: data.description,
      expenseDate: new Date(data.expenseDate),
      paidById: data.paidById,
      receipt: data.receipt,
    });

    if (data.paidById !== createdById) {
      await notificationService.notifyUser(
        householdId, data.paidById, 'EXPENSE_SHARED',
        `Expense Added: Rs. ${Number(data.amount).toFixed(2)}`,
        `${data.description} - added by someone in the household`,
        { screen: 'Expenses', params: { expenseId: expense.id } },
      );
    }

    return expense;
  },

  update: async (id: string, householdId: string, data: Record<string, unknown>) => {
    const expense = await expenseRepository.findById(id, householdId);
    if (!expense) throw new NotFoundError('Expense');
    if (data.expenseDate) data.expenseDate = new Date(data.expenseDate as string);
    return expenseRepository.update(id, data);
  },

  delete: async (id: string, householdId: string) => {
    const expense = await expenseRepository.findById(id, householdId);
    if (!expense) throw new NotFoundError('Expense');
    return expenseRepository.delete(id);
  },

  getCategories: (householdId: string) =>
    prisma.expenseCategory.findMany({
      where: { OR: [{ householdId }, { isDefault: true }] },
      orderBy: { name: 'asc' },
    }),
};
