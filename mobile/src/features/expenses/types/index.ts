import { z } from 'zod';

export const createExpenseSchema = z.object({
  categoryId: z.string().uuid(),
  amount: z.number().positive(),
  description: z.string().min(1),
  expenseDate: z.string(),
  paidById: z.string().uuid(),
});

export type CreateExpenseForm = z.infer<typeof createExpenseSchema>;
