import api from './axios.config';
import { ApiResponse } from '../types/api.types';

export interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  paymentMethod: string;
  date: string;
  createdAt: string;
  staffId?: { _id: string; name: string };
}

export interface ExpenseSummary {
  expenses: Expense[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  summary: {
    totalAmount: number;
  };
}

export const expenseApi = {
  addExpense: (data: {
    amount: number;
    category: string;
    description: string;
    paymentMethod: string;
    date?: string;
  }) => api.post<ApiResponse<Expense>>('/expenses', data),

  getExpenses: (params?: {
    startDate?: string;
    endDate?: string;
    category?: string;
    page?: number;
    limit?: number;
  }) => api.get<ApiResponse<ExpenseSummary>>('/expenses', { params }),

  deleteExpense: (id: string) => api.delete<ApiResponse<null>>(`/expenses/${id}`),
};
