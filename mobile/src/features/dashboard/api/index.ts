import api from '../../../services/api';
import type { ApiResponse, DashboardSummary } from '../../../types';

export const dashboardApi = {
  getSummary: () =>
    api.get<ApiResponse<DashboardSummary>>('/dashboard').then((r) => r.data.data!),
};
