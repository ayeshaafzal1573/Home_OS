import api from '../../../services/api';
import type { ApiResponse, Household } from '../../../types';

export const householdApi = {
  get: () =>
    api.get<ApiResponse<Household>>('/household').then((r) => r.data.data!),

  create: (name: string) =>
    api.post<ApiResponse<Household>>('/household', { name }).then((r) => r.data.data!),

  update: (name: string) =>
    api.patch<ApiResponse<Household>>('/household', { name }).then((r) => r.data.data!),

  invite: (email: string, role: 'ADMIN' | 'MEMBER' = 'MEMBER') =>
    api.post<ApiResponse<Household>>('/household/invite', { email, role }),

  removeMember: (memberId: string) =>
    api.delete(`/household/member/${memberId}`),
};
