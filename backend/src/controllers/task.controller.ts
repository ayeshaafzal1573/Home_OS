import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { taskService } from '../services/task.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

const getHouseholdId = async (userId: string): Promise<string> => {
  const member = await prisma.householdMember.findFirst({ where: { userId } });
  if (!member) throw new NotFoundError('Household');
  return member.householdId;
};

export const taskController = {
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await taskService.getAll(householdId, page, limit);
    sendSuccess(res, result.tasks, 'Tasks fetched', 200, {
      total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages,
    });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const task = await taskService.getById(req.params.id, householdId);
    sendSuccess(res, task);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const task = await taskService.create(householdId, req.body);
    sendCreated(res, task, 'Task created');
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const task = await taskService.update(req.params.id, householdId, req.body);
    sendSuccess(res, task, 'Task updated');
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    await taskService.delete(req.params.id, householdId);
    sendSuccess(res, null, 'Task deleted');
  }),
};
