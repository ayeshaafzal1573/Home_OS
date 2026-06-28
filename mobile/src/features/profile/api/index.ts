import api from '../../../services/api';
import type { ApiResponse, User } from '../../../types';

export const profileApi = {
  update: (data: { name?: string; avatar?: string }) =>
    api.patch<ApiResponse<User>>('/auth/profile', data).then((r) => r.data.data!),
};
