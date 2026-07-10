import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentApi } from '../api';

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: documentApi.getAll,
  });
}

export function useCreateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }),
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: documentApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }),
  });
}
