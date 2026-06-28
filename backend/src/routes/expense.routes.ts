import { Router } from 'express';
import { expenseController } from '../controllers/expense.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import { createExpenseSchema, updateExpenseSchema, deleteExpenseSchema } from '../validators/expense.validator';

const router = Router();

router.use(authenticate);

router.get('/',            expenseController.getAll);
router.get('/categories',  expenseController.getCategories);
router.get('/:id',         expenseController.getById);
router.post('/',           validate(createExpenseSchema), expenseController.create);
router.patch('/:id',       validate(updateExpenseSchema), expenseController.update);
router.delete('/:id',      validate(deleteExpenseSchema), expenseController.delete);

export default router;
