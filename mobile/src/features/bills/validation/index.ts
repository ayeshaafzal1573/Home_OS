import { z } from 'zod';

export const createBillSchema = z.object({
  billType: z.string().min(1, 'Select bill type'),
  amount: z.number({ message: 'Enter amount' }).positive(),
  dueDate: z.string().min(1, 'Select due date'),
});
