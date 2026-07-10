import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export const documentRepository = {
  findByHouseholdId: (householdId: string) =>
    prisma.document.findMany({ where: { householdId }, orderBy: { createdAt: 'desc' } }),

  findById: (id: string) =>
    prisma.document.findUnique({ where: { id } }),

  create: (data: Prisma.DocumentCreateInput) =>
    prisma.document.create({ data }),

  delete: (id: string) =>
    prisma.document.delete({ where: { id } }),
};
