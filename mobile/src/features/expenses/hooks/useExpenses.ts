import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expenseApi } from '../api';

export function useExpenses(page = 1) {
  return useQuery({
    queryKey: ['expenses', page],
    queryFn: () => expenseApi.getAll(page),
  });
}

export function useExpenseCategories() {
  return useQuery({
    queryKey: ['expense-categories'],
    queryFn: expenseApi.getCategories,
  });
}

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: expenseApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: expenseApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  });
}
