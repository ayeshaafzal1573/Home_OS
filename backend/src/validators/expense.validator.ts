import { z } from 'zod';

export const createExpenseSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid('Invalid category ID'),
    amount: z.number().positive('Amount must be positive'),
    description: z.string().min(1, 'Description is required'),
    expenseDate: z.string().datetime({ message: 'Invalid date format' }),
    paidById: z.string().uuid('Invalid user ID'),
    receipt: z.string().url().optional(),
  }),
});

export const updateExpenseSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid expense ID'),
  }),
  body: z.object({
    categoryId: z.string().uuid().optional(),
    amount: z.number().positive().optional(),
    description: z.string().min(1).optional(),
    expenseDate: z.string().datetime().optional(),
    paidById: z.string().uuid().optional(),
    receipt: z.string().url().optional(),
  }),
});

export const deleteExpenseSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid expense ID'),
  }),
});
