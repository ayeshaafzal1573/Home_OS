import { groceryRepository } from '../repositories/grocery.repository';
import { NotFoundError } from '../utils/errors';

export const groceryService = {
  getAllLists: (householdId: string) =>
    groceryRepository.findAllLists(householdId),

  getListById: async (id: string, householdId: string) => {
    const list = await groceryRepository.findListById(id, householdId);
    if (!list) throw new NotFoundError('Grocery list');
    return list;
  },

  createList: (householdId: string, createdById: string, name: string) =>
    groceryRepository.createList({ householdId, name, createdById }),

  updateList: async (id: string, householdId: string, name: string) => {
    const list = await groceryRepository.findListById(id, householdId);
    if (!list) throw new NotFoundError('Grocery list');
    return groceryRepository.updateList(id, { name });
  },

  deleteList: async (id: string, householdId: string) => {
    const list = await groceryRepository.findListById(id, householdId);
    if (!list) throw new NotFoundError('Grocery list');
    return groceryRepository.deleteList(id);
  },

  addItem: async (listId: string, householdId: string, data: { title: string; quantity: string }) => {
    const list = await groceryRepository.findListById(listId, householdId);
    if (!list) throw new NotFoundError('Grocery list');
    return groceryRepository.createItem({ listId, ...data });
  },

  updateItem: async (listId: string, itemId: string, householdId: string, data: Record<string, unknown>) => {
    const list = await groceryRepository.findListById(listId, householdId);
    if (!list) throw new NotFoundError('Grocery list');
    const item = await groceryRepository.findItemById(itemId);
    if (!item || item.listId !== listId) throw new NotFoundError('Grocery item');
    return groceryRepository.updateItem(itemId, data);
  },

  deleteItem: async (listId: string, itemId: string, householdId: string) => {
    const list = await groceryRepository.findListById(listId, householdId);
    if (!list) throw new NotFoundError('Grocery list');
    const item = await groceryRepository.findItemById(itemId);
    if (!item || item.listId !== listId) throw new NotFoundError('Grocery item');
    return groceryRepository.deleteItem(itemId);
  },
};
