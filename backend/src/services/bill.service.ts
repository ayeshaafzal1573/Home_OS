import { billRepository } from '../repositories/bill.repository';
import { NotFoundError } from '../utils/errors';
import { PAGINATION_DEFAULTS } from '../config/constants';

export const billService = {
  getAll: async (householdId: string, page = 1, limit = PAGINATION_DEFAULTS.LIMIT) => {
    const skip = (page - 1) * limit;
    const [bills, total] = await Promise.all([
      billRepository.findAll(householdId, skip, limit),
      billRepository.count(householdId),
    ]);
    return { bills, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  getById: async (id: string, householdId: string) => {
    const bill = await billRepository.findById(id, householdId);
    if (!bill) throw new NotFoundError('Bill');
    return bill;
  },

  create: async (householdId: string, data: {
    billType: string;
    amount: number;
    dueDate: string;
  }) => {
    return billRepository.create({
      householdId,
      billType: data.billType,
      amount: data.amount,
      dueDate: new Date(data.dueDate),
    });
  },

  update: async (id: string, householdId: string, data: Record<string, unknown>) => {
    const bill = await billRepository.findById(id, householdId);
    if (!bill) throw new NotFoundError('Bill');
    if (data.dueDate) data.dueDate = new Date(data.dueDate as string);
    if (data.paidDate) data.paidDate = new Date(data.paidDate as string);
    return billRepository.update(id, data);
  },

  delete: async (id: string, householdId: string) => {
    const bill = await billRepository.findById(id, householdId);
    if (!bill) throw new NotFoundError('Bill');
    return billRepository.delete(id);
  },

  markAsPaid: async (id: string, householdId: string) => {
    const bill = await billRepository.findById(id, householdId);
    if (!bill) throw new NotFoundError('Bill');
    return billRepository.update(id, { status: 'PAID', paidDate: new Date() });
  },
};
