import api from '../../../services/api';
import type { ApiResponse, Expense, ExpenseCategory } from '../../../types';

export const expenseApi = {
  getAll: (page = 1, limit = 20) =>
    api.get<ApiResponse<Expense[]>>('/expenses', { params: { page, limit } }).then((r) => ({
      expenses: r.data.data!,
      meta: r.data.meta!,
    })),

  getById: (id: string) =>
    api.get<ApiResponse<Expense>>(`/expenses/${id}`).then((r) => r.data.data!),

  create: (data: {
    categoryId: string;
    amount: number;
    description: string;
    expenseDate: string;
    paidById: string;
  }) => api.post<ApiResponse<Expense>>('/expenses', data).then((r) => r.data.data!),

  update: (id: string, data: Partial<{
    categoryId: string;
    amount: number;
    description: string;
    expenseDate: string;
    paidById: string;
  }>) => api.patch<ApiResponse<Expense>>(`/expenses/${id}`, data).then((r) => r.data.data!),

  delete: (id: string) => api.delete(`/expenses/${id}`),

  getCategories: () =>
    api.get<ApiResponse<ExpenseCategory[]>>('/expenses/categories').then((r) => r.data.data!),
};
