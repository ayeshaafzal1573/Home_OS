import { prisma } from '../config/prisma';
import { HouseholdRole, Prisma } from '@prisma/client';

export const householdRepository = {
  create: (data: Prisma.HouseholdCreateInput) =>
    prisma.household.create({ data, include: { members: true } }),

  findById: (id: string) =>
    prisma.household.findUnique({
      where: { id },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true, avatar: true } } } },
      },
    }),

  findByOwnerId: (ownerId: string) =>
    prisma.household.findFirst({ where: { ownerId } }),

  update: (id: string, data: Prisma.HouseholdUpdateInput) =>
    prisma.household.update({ where: { id }, data }),

  addMember: (householdId: string, userId: string, role: HouseholdRole = 'MEMBER') =>
    prisma.householdMember.create({ data: { householdId, userId, role } }),

  findMember: (householdId: string, userId: string) =>
    prisma.householdMember.findUnique({ where: { householdId_userId: { householdId, userId } } }),

  removeMember: (id: string) =>
    prisma.householdMember.delete({ where: { id } }),

  findMemberById: (id: string) =>
    prisma.householdMember.findUnique({ where: { id } }),

  updateMemberRole: (id: string, role: HouseholdRole) =>
    prisma.householdMember.update({ where: { id }, data: { role } }),
};
