import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groceryApi } from '../api';

export function useGroceryLists() {
  return useQuery({
    queryKey: ['grocery-lists'],
    queryFn: groceryApi.getAll,
  });
}

export function useCreateGroceryList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: groceryApi.createList,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['grocery-lists'] }),
  });
}

export function useDeleteGroceryList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: groceryApi.deleteList,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['grocery-lists'] }),
  });
}

export function useAddGroceryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, data }: { listId: string; data: { title: string; quantity?: string } }) =>
      groceryApi.addItem(listId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['grocery-lists'] }),
  });
}

export function useToggleGroceryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, itemId, completed }: { listId: string; itemId: string; completed: boolean }) =>
      groceryApi.updateItem(listId, itemId, { completed }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['grocery-lists'] }),
  });
}

export function useDeleteGroceryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, itemId }: { listId: string; itemId: string }) =>
      groceryApi.deleteItem(listId, itemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['grocery-lists'] }),
  });
}
