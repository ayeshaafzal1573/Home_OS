import { z } from 'zod';

export const createHouseholdSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Household name must be at least 2 characters'),
  }),
});

export const updateHouseholdSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
  }),
});

export const inviteMemberSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    role: z.enum(['ADMIN', 'MEMBER']).default('MEMBER'),
  }),
});

export const removeMemberSchema = z.object({
  params: z.object({
    memberId: z.string().uuid('Invalid member ID'),
  }),
});
