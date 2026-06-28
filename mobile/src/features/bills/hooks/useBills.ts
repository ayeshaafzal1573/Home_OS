import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { billApi } from '../api';

export function useBills(page = 1) {
  return useQuery({
    queryKey: ['bills', page],
    queryFn: () => billApi.getAll(page),
  });
}

export function useCreateBill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: billApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bills'] }),
  });
}

export function useMarkBillPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: billApi.markAsPaid,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bills'] }),
  });
}

export function useDeleteBill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: billApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bills'] }),
  });
}
