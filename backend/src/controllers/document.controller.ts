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
    const file = req.file as any;
    const fileUrl = file?.path || file?.location || '';
    const doc = await documentService.create(req.user!.userId, { title, category, fileUrl });
    sendCreated(res, doc, 'Document created');
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    await documentService.delete(req.user!.userId, req.params.id);
    sendSuccess(res, null, 'Document deleted');
  }),
};
