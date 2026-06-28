import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { expenseService } from '../services/expense.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

const getHouseholdId = async (userId: string): Promise<string> => {
  const member = await prisma.householdMember.findFirst({ where: { userId } });
  if (!member) throw new NotFoundError('Household');
  return member.householdId;
};

export const expenseController = {
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await expenseService.getAll(householdId, page, limit);
    sendSuccess(res, result.expenses, 'Expenses fetched', 200, {
      total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages,
    });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const expense = await expenseService.getById(req.params.id, householdId);
    sendSuccess(res, expense);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const expense = await expenseService.create(householdId, req.user!.userId, req.body);
    sendCreated(res, expense, 'Expense added');
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const expense = await expenseService.update(req.params.id, householdId, req.body);
    sendSuccess(res, expense, 'Expense updated');
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    await expenseService.delete(req.params.id, householdId);
    sendSuccess(res, null, 'Expense deleted');
  }),

  getCategories: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const categories = await expenseService.getCategories(householdId);
    sendSuccess(res, categories);
  }),
};
