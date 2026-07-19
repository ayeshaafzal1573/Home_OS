import { prisma } from '../config/prisma';
import { notificationService } from './notification.service';
import { logger } from '../utils/logger';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const notificationScheduler = {
  checkUpcomingBills: async () => {
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * MS_PER_DAY);

    const pendingBills = await prisma.bill.findMany({
      where: {
        status: 'PENDING',
        dueDate: { gte: now, lte: sevenDaysLater },
      },
      include: { household: true },
    });

    for (const bill of pendingBills) {
      const daysUntilDue = Math.ceil((bill.dueDate.getTime() - now.getTime()) / MS_PER_DAY);

      const alreadyNotified = await prisma.notification.findFirst({
        where: {
          householdId: bill.householdId,
          type: 'BILL_REMINDER',
          data: { path: ['billId'], equals: bill.id },
          createdAt: { gte: new Date(now.getTime() - 12 * MS_PER_DAY) },
        },
      });

      if (alreadyNotified) continue;

      let title: string;
      let body: string;

      if (daysUntilDue <= 1) {
        title = `Bill Due Today: ${bill.billType}`;
        body = `${bill.billType} bill of Rs. ${Number(bill.amount).toFixed(2)} is due today`;
      } else if (daysUntilDue <= 3) {
        title = `Bill Due in ${daysUntilDue} Days: ${bill.billType}`;
        body = `${bill.billType} bill of Rs. ${Number(bill.amount).toFixed(2)} is due in ${daysUntilDue} days`;
      } else {
        title = `Upcoming Bill: ${bill.billType}`;
        body = `${bill.billType} bill of Rs. ${Number(bill.amount).toFixed(2)} is due in ${daysUntilDue} days`;
      }

      await notificationService.notifyHousehold(
        bill.householdId,
        'BILL_REMINDER',
        title,
        body,
        { screen: 'Bills', params: { billId: bill.id } },
      );
    }

    const overdueBills = await prisma.bill.findMany({
      where: {
        status: 'PENDING',
        dueDate: { lt: now },
      },
      include: { household: true },
    });

    for (const bill of overdueBills) {
      const daysOverdue = Math.ceil((now.getTime() - bill.dueDate.getTime()) / MS_PER_DAY);

      const alreadyNotified = await prisma.notification.findFirst({
        where: {
          householdId: bill.householdId,
          type: 'BILL_OVERDUE',
          data: { path: ['billId'], equals: bill.id },
          createdAt: { gte: new Date(now.getTime() - 2 * MS_PER_DAY) },
        },
      });

      if (alreadyNotified) continue;

      await notificationService.notifyHousehold(
        bill.householdId,
        'BILL_OVERDUE',
        `Bill Overdue: ${bill.billType}`,
        `${bill.billType} bill of Rs. ${Number(bill.amount).toFixed(2)} was due ${daysOverdue} day(s) ago`,
        { screen: 'Bills', params: { billId: bill.id } },
      );

      await prisma.bill.update({ where: { id: bill.id }, data: { status: 'OVERDUE' } });
    }
  },

  checkBudgetAlerts: async () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 1);

    const households = await prisma.household.findMany({
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, monthlyBudget: true },
            },
          },
        },
      },
    });

    for (const household of households) {
      const memberBudgets = new Map<string, { name: string; budget: number }>();
      for (const member of household.members) {
        memberBudgets.set(member.userId, {
          name: member.user.name,
          budget: member.user.monthlyBudget,
        });
      }

      const expenses = await prisma.expense.findMany({
        where: {
          householdId: household.id,
          expenseDate: { gte: monthStart, lt: monthEnd },
        },
        select: { amount: true, paidById: true },
      });

      const spendingByUser = new Map<string, number>();
      let totalSpending = 0;
      for (const expense of expenses) {
        totalSpending += Number(expense.amount);
        const current = spendingByUser.get(expense.paidById) || 0;
        spendingByUser.set(expense.paidById, current + Number(expense.amount));
      }

      for (const [userId, info] of memberBudgets) {
        const userSpending = spendingByUser.get(userId) || 0;
        if (userSpending > info.budget) {
          const overBy = userSpending - info.budget;
          const percentage = Math.round((userSpending / info.budget) * 100);

          const alreadyNotified = await prisma.notification.findFirst({
            where: {
              householdId: household.id,
              userId,
              type: 'BUDGET_ALERT',
              createdAt: { gte: new Date(now.getTime() - MS_PER_DAY) },
            },
          });

          if (!alreadyNotified) {
            await notificationService.notifyUser(
              household.id,
              userId,
              'BUDGET_ALERT',
              `Budget Exceeded`,
              `${info.name}, you have spent Rs. ${userSpending.toLocaleString()} out of Rs. ${info.budget.toLocaleString()} (${percentage}%). Over budget by Rs. ${overBy.toLocaleString()}.`,
              { screen: 'Dashboard' },
            );
          }
        }
      }

      const householdBudget = household.members.length > 0
        ? Math.max(...household.members.map((m) => m.user.monthlyBudget))
        : 5000;

      if (totalSpending > householdBudget) {
        const alreadyNotified = await prisma.notification.findFirst({
          where: {
            householdId: household.id,
            type: 'BUDGET_ALERT',
            userId: null,
            createdAt: { gte: new Date(now.getTime() - MS_PER_DAY) },
          },
        });

        if (!alreadyNotified) {
          await notificationService.notifyHousehold(
            household.id,
            'BUDGET_ALERT',
            `Household Budget Exceeded`,
            `Total spending this month is Rs. ${totalSpending.toLocaleString()}, which exceeds the household budget of Rs. ${householdBudget.toLocaleString()}.`,
            { screen: 'Dashboard' },
          );
        }
      }
    }
  },

  checkWarrantyExpiry: async () => {
    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * MS_PER_DAY);

    const expiringAppliances = await prisma.appliance.findMany({
      where: {
        warrantyUntil: { gte: now, lte: thirtyDaysLater },
      },
      include: { household: true },
    });

    for (const appliance of expiringAppliances) {
      const daysUntilExpiry = Math.ceil((appliance.warrantyUntil!.getTime() - now.getTime()) / MS_PER_DAY);

      const alreadyNotified = await prisma.notification.findFirst({
        where: {
          householdId: appliance.householdId,
          type: 'WARRANTY_EXPIRY',
          data: { path: ['applianceId'], equals: appliance.id },
          createdAt: { gte: new Date(now.getTime() - 7 * MS_PER_DAY) },
        },
      });

      if (alreadyNotified) continue;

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
      const alreadyNotified = await prisma.notification.findFirst({
        where: {
          householdId: task.householdId,
          type: 'TASK_ASSIGNED',
          data: { path: ['taskId'], equals: task.id },
          createdAt: { gte: new Date(now.getTime() - 2 * MS_PER_DAY) },
        },
      });

      if (alreadyNotified) continue;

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
    logger.info('Running notification scheduler...');
    const results = await Promise.allSettled([
      notificationScheduler.checkUpcomingBills(),
      notificationScheduler.checkBudgetAlerts(),
      notificationScheduler.checkWarrantyExpiry(),
      notificationScheduler.checkOverdueTasks(),
    ]);

    results.forEach((result, i) => {
      if (result.status === 'rejected') {
        logger.error(`Scheduler check ${i} failed:`, result.reason);
      }
    });
    logger.info('Notification scheduler completed');
  },
};
