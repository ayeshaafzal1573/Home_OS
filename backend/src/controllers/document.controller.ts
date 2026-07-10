import { Response } from 'express';
import { AuthRequest } from '../middlewares/authenticate';
import { documentService } from '../services/document.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess, sendCreated } from '../utils/response';

export const documentController = {
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const docs = await documentService.getAll(req.user!.userId);
    sendSuccess(res, docs);
  }),

  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { title, category } = req.body;
    const doc = await documentService.create(req.user!.userId, { title, category });
    sendCreated(res, doc, 'Document created');
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    await documentService.delete(req.user!.userId, req.params.id);
    sendSuccess(res, null, 'Document deleted');
  }),
};
