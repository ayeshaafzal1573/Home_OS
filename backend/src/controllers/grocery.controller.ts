import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { groceryService } from '../services/grocery.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

const getHouseholdId = async (userId: string): Promise<string> => {
  const member = await prisma.householdMember.findFirst({ where: { userId } });
  if (!member) throw new NotFoundError('Household');
  return member.householdId;
};

export const groceryController = {
  getAllLists: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const lists = await groceryService.getAllLists(householdId);
    sendSuccess(res, lists);
  }),

  getListById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const list = await groceryService.getListById(req.params.id, householdId);
    sendSuccess(res, list);
  }),

  createList: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const list = await groceryService.createList(householdId, req.user!.userId, req.body.name);
    sendCreated(res, list, 'Grocery list created');
  }),

  updateList: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const list = await groceryService.updateList(req.params.id, householdId, req.body.name);
    sendSuccess(res, list, 'List updated');
  }),

  deleteList: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    await groceryService.deleteList(req.params.id, householdId);
    sendSuccess(res, null, 'List deleted');
  }),

  addItem: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const item = await groceryService.addItem(req.params.id, householdId, req.body);
    sendCreated(res, item, 'Item added');
  }),

  updateItem: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    const item = await groceryService.updateItem(req.params.id, req.params.itemId, householdId, req.body);
    sendSuccess(res, item, 'Item updated');
  }),

  deleteItem: asyncHandler(async (req: AuthRequest, res: Response) => {
    const householdId = await getHouseholdId(req.user!.userId);
    await groceryService.deleteItem(req.params.id, req.params.itemId, householdId);
    sendSuccess(res, null, 'Item deleted');
  }),
};
