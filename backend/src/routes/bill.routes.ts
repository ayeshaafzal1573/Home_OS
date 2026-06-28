import { Router } from 'express';
import { billController } from '../controllers/bill.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { createBillSchema, updateBillSchema, deleteBillSchema } from '../validators/bill.validator';

const router = Router();

router.use(authenticate);

router.get('/',           billController.getAll);
router.get('/:id',        billController.getById);
router.post('/',          validate(createBillSchema), billController.create);
router.patch('/:id',      validate(updateBillSchema), billController.update);
router.patch('/:id/pay',  billController.markAsPaid);
router.delete('/:id',     validate(deleteBillSchema), billController.delete);

export default router;
