import api from '../../../services/api';
import type { ApiResponse, GroceryList, GroceryItem } from '../../../types';

export const groceryApi = {
  getAll: () =>
    api.get<ApiResponse<GroceryList[]>>('/groceries').then((r) => r.data.data!),

  createList: (name: string) =>
    api.post<ApiResponse<GroceryList>>('/groceries', { name }).then((r) => r.data.data!),

  deleteList: (id: string) =>
    api.delete(`/groceries/${id}`),

  addItem: (listId: string, data: { title: string; quantity?: string }) =>
    api.post<ApiResponse<GroceryItem>>(`/groceries/${listId}/items`, data).then((r) => r.data.data!),

  updateItem: (listId: string, itemId: string, data: Record<string, unknown>) =>
    api.patch<ApiResponse<GroceryItem>>(`/groceries/${listId}/items/${itemId}`, data).then((r) => r.data.data!),

  deleteItem: (listId: string, itemId: string) =>
    api.delete(`/groceries/${listId}/items/${itemId}`),
};
