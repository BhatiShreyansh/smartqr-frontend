import api from './axios.config';
import { ApiResponse, PaginatedResponse } from '../types/api.types';
import {
  Customer,
  CreateCustomerRequest,
  KhataTransaction,
} from '../types/customer.types';

export const customerApi = {
  getCustomers: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => api.get<PaginatedResponse<Customer>>('/customers', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<Customer>>(`/customers/${id}`),

  create: (data: CreateCustomerRequest) =>
    api.post<ApiResponse<Customer>>('/customers', data),

  update: (id: string, data: Partial<CreateCustomerRequest>) =>
    api.put<ApiResponse<Customer>>(`/customers/${id}`, data),

  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/customers/${id}`),

  // Khata / Ledger
  getKhata: (
    customerId: string,
    params?: { page?: number; limit?: number },
  ) =>
    api.get<PaginatedResponse<KhataTransaction>>(
      `/customers/${customerId}/khata`,
      { params },
    ),

  addKhataTransaction: (
    customerId: string,
    data: { type: 'debit' | 'credit'; amount: number; description: string },
  ) =>
    api.post<ApiResponse<KhataTransaction>>(
      `/customers/${customerId}/khata`,
      data,
    ),

  collectPayment: (customerId: string, amount: number, paymentMethod: string) =>
    api.post<ApiResponse<KhataTransaction>>(
      `/customers/${customerId}/collect`,
      { amount, paymentMethod },
    ),

  getOutstanding: () =>
    api.get<ApiResponse<{ total: number; count: number; customers: Customer[] }>>(
      '/customers/outstanding',
    ),
};
