import api from './axios.config';
import { ApiResponse, PaginatedResponse } from '../types/api.types';

export interface Staff {
  _id: string;
  shopId: string;
  name: string;
  phone: string;
  role: 'manager' | 'cashier' | 'staff';
  pin: string;
  isActive: boolean;
  lastSeen?: string;
  totalSales?: number;
  permissions: string[];
  createdAt: string;
}

export interface StaffActivity {
  _id: string;
  staffId: string;
  action: string;
  details: string;
  createdAt: string;
}

export const staffApi = {
  getStaff: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<Staff>>('/staff', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<Staff>>(`/staff/${id}`),

  create: (data: {
    name: string;
    phone: string;
    role: string;
    pin: string;
    permissions?: string[];
  }) => api.post<ApiResponse<Staff>>('/staff', data),

  update: (id: string, data: Partial<Staff>) =>
    api.put<ApiResponse<Staff>>(`/staff/${id}`, data),

  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/staff/${id}`),

  getActivity: (id: string, params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<StaffActivity>>(`/staff/${id}/activity`, {
      params,
    }),

  toggleActive: (id: string) =>
    api.patch<ApiResponse<Staff>>(`/staff/${id}/toggle-active`),

  resetPin: (id: string, newPin: string) =>
    api.patch<ApiResponse<null>>(`/staff/${id}/reset-pin`, { newPin }),
};
