import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { billService } from '../services/bill.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

const getHouseholdId = async (userId: string): Promise<string> => {
  const member = await prisma.householdMember.findFirst({ where: { userId } });
  if (!member) throw new NotFoundError('Household');
  return member.householdId;
};

export const billController = {
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await billService.getAll(householdId, page, limit);
    sendSuccess(res, result.bills, 'Bills fetched', 200, {
      total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages,
    });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const bill = await billService.getById(req.params.id, householdId);
    sendSuccess(res, bill);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const bill = await billService.create(householdId, req.body);
    sendCreated(res, bill, 'Bill added');
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const bill = await billService.update(req.params.id, householdId, req.body);
    sendSuccess(res, bill, 'Bill updated');
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    await billService.delete(req.params.id, householdId);
    sendSuccess(res, null, 'Bill deleted');
  }),

  markAsPaid: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const bill = await billService.markAsPaid(req.params.id, householdId);
    sendSuccess(res, bill, 'Bill marked as paid');
  }),
};
