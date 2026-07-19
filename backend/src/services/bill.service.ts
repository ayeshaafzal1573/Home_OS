import { billRepository } from '../repositories/bill.repository';
import { NotFoundError } from '../utils/errors';
import { PAGINATION_DEFAULTS } from '../config/constants';
import { notificationService } from './notification.service';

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
    const bill = await billRepository.create({
      householdId,
      billType: data.billType,
      amount: data.amount,
      dueDate: new Date(data.dueDate),
    });

    await notificationService.notifyHousehold(
      householdId, 'BILL_REMINDER',
      `New Bill: ${data.billType}`,
      `${data.billType} bill of Rs. ${Number(data.amount).toFixed(2)} added, due ${new Date(data.dueDate).toLocaleDateString()}`,
      { screen: 'Bills', params: { billId: bill.id } },
    );

    return bill;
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
    const updated = await billRepository.update(id, { status: 'PAID', paidDate: new Date() });

    await notificationService.notifyHousehold(
      householdId, 'BILL_REMINDER',
      `Bill Paid: ${bill.billType}`,
      `${bill.billType} bill of Rs. ${Number(bill.amount).toFixed(2)} has been marked as paid`,
      { screen: 'Bills', params: { billId: id } },
    );

    return updated;
  },
};
