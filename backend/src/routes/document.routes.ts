import { Router } from 'express';
import { documentController } from '../controllers/document.controller';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.use(authenticate);

router.get('/',    documentController.getAll);
router.post('/',   documentController.create);
router.delete('/:id', documentController.delete);

export default router;
