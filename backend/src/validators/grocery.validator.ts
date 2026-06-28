import { z } from 'zod';

export const createGroceryListSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'List name is required'),
  }),
});

export const updateGroceryListSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid list ID') }),
  body: z.object({ name: z.string().min(1) }),
});

export const createGroceryItemSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid list ID') }),
  body: z.object({
    title: z.string().min(1, 'Item title is required'),
    quantity: z.string().default('1'),
  }),
});

export const updateGroceryItemSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
    itemId: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(1).optional(),
    quantity: z.string().optional(),
    completed: z.boolean().optional(),
  }),
});
