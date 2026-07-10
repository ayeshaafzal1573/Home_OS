import { documentRepository } from '../repositories/document.repository';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { prisma } from '../config/prisma';

export const documentService = {
  getAll: async (userId: string) => {
    const member = await prisma.householdMember.findFirst({ where: { userId } });
    if (!member) throw new NotFoundError('Household');
    return documentRepository.findByHouseholdId(member.householdId);
  },

  create: async (userId: string, data: { title: string; category: string; fileUrl?: string }) => {
    const member = await prisma.householdMember.findFirst({ where: { userId } });
    if (!member) throw new NotFoundError('Household');
    return documentRepository.create({
      title: data.title,
      category: data.category,
      fileUrl: data.fileUrl ?? '',
      household: { connect: { id: member.householdId } },
      uploadedById: userId,
    });
  },

  delete: async (userId: string, documentId: string) => {
    const member = await prisma.householdMember.findFirst({ where: { userId } });
    if (!member) throw new NotFoundError('Household');
    const doc = await documentRepository.findById(documentId);
    if (!doc || doc.householdId !== member.householdId) throw new NotFoundError('Document');
    return documentRepository.delete(documentId);
  },
};
