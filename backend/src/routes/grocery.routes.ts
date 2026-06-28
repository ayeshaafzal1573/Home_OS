import { Router } from 'express';
import { groceryController } from '../controllers/grocery.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import {
  createGroceryListSchema, updateGroceryListSchema,
  createGroceryItemSchema, updateGroceryItemSchema,
} from '../validators/grocery.validator';

const router = Router();

router.use(authenticate);

// Lists
router.get('/',           groceryController.getAllLists);
router.get('/:id',        groceryController.getListById);
router.post('/',          validate(createGroceryListSchema), groceryController.createList);
router.patch('/:id',      validate(updateGroceryListSchema), groceryController.updateList);
router.delete('/:id',     groceryController.deleteList);

// Items within a list
router.post('/:id/items',              validate(createGroceryItemSchema), groceryController.addItem);
router.patch('/:id/items/:itemId',     validate(updateGroceryItemSchema), groceryController.updateItem);
router.delete('/:id/items/:itemId',    groceryController.deleteItem);

export default router;
