import api, { setTokens } from './api';
import type { ApiResponse, User } from '../types';
import { getItem } from '../store/storage';
import { STORAGE_KEYS } from '../constants';

interface AuthResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  register: (name: string, email: string, password: string) =>
    api.post<ApiResponse<AuthResult>>('/auth/register', { name, email, password }).then((r) => {
      setTokens(r.data.data!.accessToken, r.data.data!.refreshToken);
      return r.data.data!;
    }),

  login: (email: string, password: string) =>
    api.post<ApiResponse<AuthResult>>('/auth/login', { email, password }).then((r) => {
      setTokens(r.data.data!.accessToken, r.data.data!.refreshToken);
      return r.data.data!;
    }),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', { refreshToken }),

  logout: async () => {
    const refreshToken = getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (refreshToken) {
      await api.post<ApiResponse<null>>('/auth/logout', { refreshToken }).catch(() => {});
    }
    const { clearTokens } = await import('./api');
    clearTokens();
  },

  forgotPassword: (email: string) =>
    api.post<ApiResponse<null>>('/auth/forgot-password', { email }),

  verifyOTP: (email: string, otp: string) =>
    api.post<ApiResponse<null>>('/auth/verify-otp', { email, otp }),

  resetPassword: (email: string, otp: string, password: string) =>
    api.post<ApiResponse<null>>('/auth/reset-password', { email, otp, password }),

  me: () =>
    api.get<ApiResponse<User>>('/auth/me').then((r) => r.data.data!),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<ApiResponse<null>>('/auth/change-password', { currentPassword, newPassword }),

  updateProfile: (data: { name: string; email: string; phone?: string; houseNo?: string; monthlyBudget?: number }) =>
    api.put<ApiResponse<User>>('/auth/profile', data).then((r) => r.data.data!),

  uploadAvatar: (uri: string) => {
    const formData = new FormData();
    formData.append('avatar', { uri, type: 'image/jpeg', name: 'avatar.jpg' } as any);
    return api.post<ApiResponse<User>>('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data!);
  },
};
