import { z } from 'zod';

export const createExpenseSchema = z.object({
  categoryId: z.string().uuid('Select a category'),
  amount: z.number({ message: 'Enter an amount' }).positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  expenseDate: z.string().min(1, 'Date is required'),
  paidById: z.string().uuid('Select who paid'),
});
