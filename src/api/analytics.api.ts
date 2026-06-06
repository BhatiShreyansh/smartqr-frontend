import api from './axios.config';
import { ApiResponse } from '../types/api.types';
import { DashboardStats, SalesReport, TopProduct } from '../types/api.types';

export const analyticsApi = {
  getDashboard: (date?: string) =>
    api.get<ApiResponse<DashboardStats>>('/analytics/dashboard', { params: { date } }),

  getSalesReport: (params: {
    period: 'today' | 'week' | 'month' | 'custom';
    startDate?: string;
    endDate?: string;
  }) => api.get<ApiResponse<SalesReport>>('/analytics/sales', { params }),

  getTopProducts: (params?: { limit?: number; period?: string }) =>
    api.get<ApiResponse<TopProduct[]>>('/analytics/top-products', { params }),

  getDailyItemSales: (date?: string, page?: number, limit?: number) =>
    api.get<ApiResponse<{ items: any[]; totalCount: number }>>('/analytics/daily-item-sales', { 
      params: { date, page, limit } 
    }),

  getPaymentBreakdown: (params?: { startDate?: string; endDate?: string }) =>
    api.get<ApiResponse<{
      cash: number;
      upi: number;
      card: number;
      credit: number;
      total: number;
    }>>('/analytics/payment-breakdown', { params }),

  getWeeklyRevenue: () =>
    api.get<ApiResponse<{ day: string; revenue: number; orders: number }[]>>(
      '/analytics/weekly',
    ),

  getMonthlyRevenue: (year?: number) =>
    api.get<ApiResponse<{ month: string; revenue: number; orders: number }[]>>(
      '/analytics/monthly',
      { params: { year } },
    ),

  exportReport: (params: {
    format: 'pdf' | 'csv';
    startDate: string;
    endDate: string;
    type: 'sales' | 'inventory' | 'customers';
  }) =>
    api.get<Blob>('/analytics/export', {
      params,
      responseType: 'blob',
    }),
};
