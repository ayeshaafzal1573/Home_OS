import { expenseRepository } from '../repositories/expense.repository';
import { billRepository } from '../repositories/bill.repository';
import { taskRepository } from '../repositories/task.repository';
import { groceryRepository } from '../repositories/grocery.repository';

export const dashboardService = {
  getSummary: async (householdId: string) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const [
      monthlyTotalResult,
      upcomingBills,
      pendingTaskCount,
      recentExpenses,
      groceryLists,
    ] = await Promise.all([
      expenseRepository.monthlyTotal(householdId, year, month),
      billRepository.upcoming(householdId, 7),
      taskRepository.pendingCount(householdId),
      expenseRepository.recentExpenses(householdId, 5),
      groceryRepository.findAllLists(householdId),
    ]);

    const monthlySpending = Number(monthlyTotalResult._sum.amount ?? 0);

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
    };
  },
};
