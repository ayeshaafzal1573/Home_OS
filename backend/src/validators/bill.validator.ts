import { z } from 'zod';

export const createBillSchema = z.object({
  body: z.object({
    billType: z.string().min(1, 'Bill type is required'),
    amount: z.number().positive('Amount must be positive'),
    dueDate: z.string().datetime({ message: 'Invalid date format' }),
  }),
});

export const updateBillSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid bill ID'),
  }),
  body: z.object({
    billType: z.string().min(1).optional(),
    amount: z.number().positive().optional(),
    dueDate: z.string().datetime().optional(),
    status: z.enum(['PENDING', 'PAID', 'OVERDUE']).optional(),
    paidDate: z.string().datetime().optional(),
  }),
});

export const deleteBillSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid bill ID'),
  }),
});
