import api from '../../../services/api';
import type { ApiResponse, Task } from '../../../types';

export const taskApi = {
  getAll: (page = 1, limit = 20) =>
    api.get<ApiResponse<Task[]>>('/tasks', { params: { page, limit } }).then((r) => ({
      tasks: r.data.data!,
      meta: r.data.meta!,
    })),

  create: (data: { title: string; description?: string; dueDate?: string; assignedToId?: string }) =>
    api.post<ApiResponse<Task>>('/tasks', data).then((r) => r.data.data!),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<ApiResponse<Task>>(`/tasks/${id}`, data).then((r) => r.data.data!),

  delete: (id: string) => api.delete(`/tasks/${id}`),
};
