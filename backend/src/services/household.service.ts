import crypto from 'crypto';
import { householdRepository } from '../repositories/household.repository';
import { userRepository } from '../repositories/user.repository';
import { expenseRepository } from '../repositories/expense.repository';
import { billRepository } from '../repositories/bill.repository';
import { taskRepository } from '../repositories/task.repository';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors';
import { EXPENSE_CATEGORIES } from '../config/constants';
import { prisma } from '../config/prisma';
import { emailService } from './email.service';
import { HouseholdRole } from '@prisma/client';

export const householdService = {
  create: async (userId: string, name: string) => {
    const existing = await householdRepository.findByOwnerId(userId);
    if (existing) throw new ConflictError('You already have a household');

    const household = await householdRepository.create({
      name,
      owner: { connect: { id: userId } },
      members: { create: { userId, role: HouseholdRole.OWNER } },
    });

    // Seed default expense categories
    await prisma.expenseCategory.createMany({
      data: EXPENSE_CATEGORIES.map((c) => ({ ...c, householdId: household.id })),
    });

    return household;
  },

  get: async (userId: string) => {
    const member = await prisma.householdMember.findFirst({ where: { userId } });
    if (!member) throw new NotFoundError('Household');
    return householdRepository.findById(member.householdId);
  },

  update: async (userId: string, name: string) => {
    const member = await prisma.householdMember.findFirst({ where: { userId } });
    if (!member) throw new NotFoundError('Household');
    if (member.role === 'MEMBER') throw new ForbiddenError('Only admins can update the household');
    return householdRepository.update(member.householdId, { name });
  },

  invite: async (requestingUserId: string, email: string, role: HouseholdRole) => {
    const requester = await prisma.householdMember.findFirst({ where: { userId: requestingUserId } });
    if (!requester) throw new NotFoundError('Household');
    if (requester.role === 'MEMBER') throw new ForbiddenError('Only admins can invite members');

    const invitedUser = await userRepository.findByEmail(email);
    if (invitedUser) {
      // User exists — add directly
      const existing = await householdRepository.findMember(requester.householdId, invitedUser.id);
      if (existing) throw new ConflictError('User is already a member of this household');
      return householdRepository.addMember(requester.householdId, invitedUser.id, role);
    }

    // User doesn't exist — send email invitation
    const household = await householdRepository.findById(requester.householdId);
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await prisma.invitation.create({
      data: {
        householdId: requester.householdId,
        email,
        role,
        token,
        invitedById: requestingUserId,
        expiresAt,
      },
    });

    await emailService.sendInvitation(email, household!.name, token);
    return { invited: false, message: 'Invitation sent via email' };
  },

  acceptInvitation: async (token: string, userId: string) => {
    const invitation = await prisma.invitation.findUnique({ where: { token } });
    if (!invitation) throw new NotFoundError('Invitation');
    if (invitation.acceptedAt) throw new ConflictError('Invitation already accepted');
    if (invitation.expiresAt < new Date()) throw new ConflictError('Invitation has expired');

    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');
    if (user.email !== invitation.email) throw new ForbiddenError('This invitation was sent to a different email');

    const existing = await householdRepository.findMember(invitation.householdId, userId);
    if (existing) throw new ConflictError('Already a member');

    await prisma.$transaction([
      householdRepository.addMember(invitation.householdId, userId, invitation.role),
      prisma.invitation.update({ where: { id: invitation.id }, data: { acceptedAt: new Date() } }),
    ]);

    return { success: true };
  },

  removeMember: async (requestingUserId: string, memberId: string) => {
    const requester = await prisma.householdMember.findFirst({ where: { userId: requestingUserId } });
    if (!requester) throw new NotFoundError('Household');
    if (requester.role === 'MEMBER') throw new ForbiddenError('Only admins can remove members');

    const target = await householdRepository.findMemberById(memberId);
    if (!target || target.householdId !== requester.householdId) throw new NotFoundError('Member');
    if (target.role === 'OWNER') throw new ForbiddenError('Cannot remove the household owner');

    return householdRepository.removeMember(memberId);
  },
};
