import api from '../../../services/api';
import type { ApiResponse } from '../../../types';

export const authApi = {
  forgotPassword: (email: string) =>
    api.post<ApiResponse<null>>('/auth/forgot-password', { email }),

  verifyOTP: (email: string, otp: string) =>
    api.post<ApiResponse<null>>('/auth/verify-otp', { email, otp }),

  resetPassword: (email: string, otp: string, password: string) =>
    api.post<ApiResponse<null>>('/auth/reset-password', { email, otp, password }),
};
