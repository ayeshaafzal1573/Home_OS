import { z } from 'zod';

export const createListSchema = z.object({
  name: z.string().min(1, 'List name is required'),
});

export const createItemSchema = z.object({
  title: z.string().min(1, 'Item name is required'),
  quantity: z.string().default('1'),
});
