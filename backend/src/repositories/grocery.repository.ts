import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export const groceryRepository = {
  // Lists
  findAllLists: (householdId: string) =>
    prisma.groceryList.findMany({
      where: { householdId },
      include: { items: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    }),

  findListById: (id: string, householdId: string) =>
    prisma.groceryList.findFirst({
      where: { id, householdId },
      include: { items: { orderBy: { createdAt: 'asc' } } },
    }),

  createList: (data: Prisma.GroceryListUncheckedCreateInput) =>
    prisma.groceryList.create({ data, include: { items: true } }),

  updateList: (id: string, data: Prisma.GroceryListUpdateInput) =>
    prisma.groceryList.update({ where: { id }, data }),

  deleteList: (id: string) =>
    prisma.groceryList.delete({ where: { id } }),

  // Items
  createItem: (data: Prisma.GroceryItemUncheckedCreateInput) =>
    prisma.groceryItem.create({ data }),

  findItemById: (id: string) =>
    prisma.groceryItem.findUnique({ where: { id } }),

  updateItem: (id: string, data: Prisma.GroceryItemUpdateInput) =>
    prisma.groceryItem.update({ where: { id }, data }),

  deleteItem: (id: string) =>
    prisma.groceryItem.delete({ where: { id } }),
};
