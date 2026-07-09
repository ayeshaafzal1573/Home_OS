import api, { setTokens, clearTokens } from './api';
import type { ApiResponse, User } from '../types';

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

  logout: () =>
    api.post<ApiResponse<null>>('/auth/logout').finally(() => clearTokens()),

  forgotPassword: (email: string) =>
    api.post<ApiResponse<null>>('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    api.post<ApiResponse<null>>('/auth/reset-password', { token, password }),

  me: () =>
    api.get<ApiResponse<User>>('/auth/me').then((r) => r.data.data!),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<ApiResponse<null>>('/auth/change-password', { currentPassword, newPassword }),

  updateProfile: (data: { name: string; email: string }) =>
    api.put<ApiResponse<User>>('/auth/profile', data).then((r) => r.data.data!),
};
