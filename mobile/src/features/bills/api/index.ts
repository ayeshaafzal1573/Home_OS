import api from '../../../services/api';
import type { ApiResponse, Bill } from '../../../types';

export const billApi = {
  getAll: (page = 1, limit = 20) =>
    api.get<ApiResponse<Bill[]>>('/bills', { params: { page, limit } }).then((r) => ({
      bills: r.data.data!,
      meta: r.data.meta!,
    })),

  create: (data: { billType: string; amount: number; dueDate: string }) =>
    api.post<ApiResponse<Bill>>('/bills', data).then((r) => r.data.data!),

  markAsPaid: (id: string) =>
    api.patch<ApiResponse<Bill>>(`/bills/${id}/pay`).then((r) => r.data.data!),

  delete: (id: string) => api.delete(`/bills/${id}`),
};
