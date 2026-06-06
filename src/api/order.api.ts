import api from './axios.config';
import { ApiResponse, PaginatedResponse } from '../types/api.types';
import { Order, CreateOrderRequest } from '../types/order.types';

export const orderApi = {
  createOrder: (data: CreateOrderRequest) =>
    api.post<ApiResponse<Order>>('/orders', data),

  getOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    paymentMethod?: string;
    startDate?: string;
    endDate?: string;
    customerId?: string;
  }) => api.get<PaginatedResponse<Order>>('/orders', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<Order>>(`/orders/${id}`),

  getDailyOrders: (date?: string) =>
    api.get<ApiResponse<{ orders: Order[]; summary: { total: number; count: number } }>>(
      '/orders/daily',
      { params: { date } },
    ),

  cancelOrder: (id: string, reason?: string) =>
    api.patch<ApiResponse<Order>>(`/orders/${id}/cancel`, { reason }),

  refundOrder: (id: string, amount?: number) =>
    api.post<ApiResponse<Order>>(`/orders/${id}/refund`, { amount }),

  getInvoicePDF: (id: string) =>
    api.get<Blob>(`/orders/${id}/invoice`, { responseType: 'blob' }),

  getByInvoiceNumber: (invoiceNumber: string) =>
    api.get<ApiResponse<Order>>(`/orders/invoice/${invoiceNumber}`),
};
