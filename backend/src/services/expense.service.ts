import { expenseRepository } from '../repositories/expense.repository';
import { NotFoundError } from '../utils/errors';
import { prisma } from '../config/prisma';
import { PAGINATION_DEFAULTS } from '../config/constants';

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
    return expenseRepository.create({
      householdId,
      createdById,
      categoryId: data.categoryId,
      amount: data.amount,
      description: data.description,
      expenseDate: new Date(data.expenseDate),
      paidById: data.paidById,
      receipt: data.receipt,
    });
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
