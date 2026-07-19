import { Router } from 'express';
import { documentController } from '../controllers/document.controller';
import { authenticate } from '../middlewares/authenticate';
import { createDocumentUpload } from '../config/cloudinary';

const router = Router();
const docUpload = createDocumentUpload();

router.use(authenticate);

router.get('/',         documentController.getAll);
router.post('/',        docUpload.single('file'), documentController.create);
router.delete('/:id',   documentController.delete);

export default router;
