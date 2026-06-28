import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    dueDate: z.string().datetime().optional(),
    assignedToId: z.string().uuid().optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid task ID') }),
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    dueDate: z.string().datetime().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
    assignedToId: z.string().uuid().optional().nullable(),
  }),
});

export const deleteTaskSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid task ID') }),
});
