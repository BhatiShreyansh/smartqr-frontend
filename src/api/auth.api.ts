import api from './axios.config';
import { ApiResponse } from '../types/api.types';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types/auth.types';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data),

  refreshToken: (refreshToken: string) =>
    api.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
      '/auth/refresh',
      { refreshToken },
    ),

  logout: () => api.post<ApiResponse<null>>('/auth/logout'),

  getMe: () => api.get<ApiResponse<User>>('/auth/me'),

  sendOTP: (phone: string) =>
    api.post<ApiResponse<{ expiresAt: string }>>('/auth/send-otp', { phone }),

  verifyOTP: (phone: string, otp: string) =>
    api.post<ApiResponse<{ verified: boolean }>>('/auth/verify-otp', {
      phone,
      otp,
    }),

  forgotPassword: (phone: string) =>
    api.post<ApiResponse<null>>('/auth/forgot-password', { phone }),

  resetPassword: (phone: string, otp: string, newPassword: string) =>
    api.post<ApiResponse<null>>('/auth/reset-password', {
      phone,
      otp,
      newPassword,
    }),

  changePassword: (oldPassword: string, newPassword: string) =>
    api.put<ApiResponse<null>>('/auth/change-password', {
      oldPassword,
      newPassword,
    }),

  updateProfile: (name: string) =>
    api.put<ApiResponse<User>>('/auth/update-profile', { name }),

  updateShop: (data: { name?: string; upiId?: string }) =>
    api.put<ApiResponse<any>>('/auth/update-shop', data),

  googleLogin: (idToken: string) =>
    api.post<ApiResponse<any>>('/auth/google-login', { idToken }),

  googleCompleteRegistration: (data: any) =>
    api.post<ApiResponse<any>>('/auth/google-complete-registration', data),
};
