import { prisma } from '../config/prisma';
import { notificationService } from './notification.service';

export const notificationScheduler = {
  checkUpcomingBills: async () => {
    const now = new Date();
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const oneDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const upcomingBills = await prisma.bill.findMany({
      where: {
        status: 'PENDING',
        dueDate: { gte: now, lte: threeDaysLater },
      },
      include: { household: true },
    });

    for (const bill of upcomingBills) {
      const daysUntilDue = Math.ceil((bill.dueDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
      const isOverdue = bill.dueDate < now;

      if (isOverdue) {
        await notificationService.notifyHousehold(
          bill.householdId,
          'BILL_OVERDUE',
          `Bill Overdue: ${bill.billType}`,
          `${bill.billType} bill of $${Number(bill.amount).toFixed(2)} was due ${Math.abs(daysUntilDue)} day(s) ago`,
          { screen: 'Bills', params: { billId: bill.id } },
        );

        await prisma.bill.update({ where: { id: bill.id }, data: { status: 'OVERDUE' } });
      } else {
        await notificationService.notifyHousehold(
          bill.householdId,
          'BILL_REMINDER',
          `Upcoming Bill: ${bill.billType}`,
          `${bill.billType} bill of $${Number(bill.amount).toFixed(2)} is due in ${daysUntilDue} day(s)`,
          { screen: 'Bills', params: { billId: bill.id } },
        );
      }
    }
  },

  checkWarrantyExpiry: async () => {
    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const expiringAppliances = await prisma.appliance.findMany({
      where: {
        warrantyUntil: { gte: now, lte: thirtyDaysLater },
      },
      include: { household: true },
    });

    for (const appliance of expiringAppliances) {
      const daysUntilExpiry = Math.ceil((appliance.warrantyUntil!.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

      await notificationService.notifyHousehold(
        appliance.householdId,
        'WARRANTY_EXPIRY',
        `Warranty Expiring: ${appliance.name}`,
        `Warranty for ${appliance.name}${appliance.brand ? ` (${appliance.brand})` : ''} expires in ${daysUntilExpiry} day(s)`,
        { screen: 'Settings', params: undefined },
      );
    }
  },

  checkOverdueTasks: async () => {
    const now = new Date();

    const overdueTasks = await prisma.task.findMany({
      where: {
        status: { not: 'DONE' },
        dueDate: { lt: now },
      },
      include: {
        household: true,
        assignedTo: true,
      },
    });

    for (const task of overdueTasks) {
      const targetUserId = task.assignedToId;
      if (targetUserId) {
        await notificationService.notifyUser(
          task.householdId,
          targetUserId,
          'TASK_ASSIGNED',
          `Overdue Task: ${task.title}`,
          `Task "${task.title}" was due ${new Date(task.dueDate!).toLocaleDateString()}`,
          { screen: 'Tasks', params: { taskId: task.id } },
        );
      } else {
        await notificationService.notifyHousehold(
          task.householdId,
          'TASK_ASSIGNED',
          `Overdue Task: ${task.title}`,
          `Task "${task.title}" is overdue`,
          { screen: 'Tasks', params: { taskId: task.id } },
        );
      }
    }
  },

  runAll: async () => {
    await Promise.allSettled([
      notificationScheduler.checkUpcomingBills(),
      notificationScheduler.checkWarrantyExpiry(),
      notificationScheduler.checkOverdueTasks(),
    ]);
  },
};
