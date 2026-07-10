import { expenseRepository } from '../repositories/expense.repository';
import { billRepository } from '../repositories/bill.repository';
import { taskRepository } from '../repositories/task.repository';
import { groceryRepository } from '../repositories/grocery.repository';
import { prisma } from '../config/prisma';
import { NotFoundError } from '../utils/errors';

const CATEGORY_COLORS = [
  '#6C63FF',
  '#F59E0B',
  '#10B981',
  '#EF4444',
  '#3B82F6',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#F97316',
  '#6366F1',
];

export const dashboardService = {
  getSummary: async (householdId: string, userId?: string) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    let totalBudget = 5000;
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { monthlyBudget: true } });
      if (user) totalBudget = user.monthlyBudget;
    }

    const [
      monthlyTotalResult,
      upcomingBills,
      pendingTaskCount,
      recentExpenses,
      groceryLists,
      monthlyExpenses,
      pendingTasks,
    ] = await Promise.all([
      expenseRepository.monthlyTotal(householdId, year, month),
      billRepository.upcoming(householdId, 7),
      taskRepository.pendingCount(householdId),
      expenseRepository.recentExpenses(householdId, 5),
      groceryRepository.findAllLists(householdId),
      expenseRepository.monthlyByCategory(householdId, year, month),
      taskRepository.pendingTasks(householdId, 5),
    ]);

    const monthlySpending = Number(monthlyTotalResult._sum.amount ?? 0);

    const categoryMap = new Map<string, number>();
    monthlyExpenses.forEach((e) => {
      const name = e.category.name;
      categoryMap.set(name, (categoryMap.get(name) ?? 0) + Number(e.amount));
    });
    const totalSpent = Array.from(categoryMap.values()).reduce((a, b) => a + b, 0);

    const spendingByCategory = Array.from(categoryMap.entries()).map(([category, amount], i) => ({
      category,
      amount,
      percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    }));

    const estimatedIncome = Math.round(monthlySpending * 1.25);
    const saved = estimatedIncome - monthlySpending;
    const budgetUsed = Math.min(monthlySpending, totalBudget);
    const budgetRemaining = totalBudget - budgetUsed;
    const budgetProgress = totalBudget > 0 ? (budgetUsed / totalBudget) * 100 : 0;

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];

    const groceryProgress = groceryLists.map((list) => ({
      id: list.id,
      name: list.name,
      total: list.items.length,
      completed: list.items.filter((i) => i.completed).length,
    }));

    return {
      monthlySpending,
      upcomingBills,
      pendingTaskCount,
      recentExpenses,
      groceryProgress,
      month: monthNames[month - 1],
      year,
      totalBudget,
      budgetUsed,
      budgetRemaining,
      budgetProgress,
      income: estimatedIncome,
      spent: monthlySpending,
      saved,
      spendingByCategory,
      pendingTasks,
    };
  },
};
