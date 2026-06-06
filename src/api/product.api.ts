import { Platform } from 'react-native';
import api from './axios.config';
import { ApiResponse, PaginatedResponse } from '../types/api.types';
import { Product, CreateProductRequest, Category } from '../types/product.types';

export const productApi = {
  getProducts: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    lowStock?: boolean;
  }) =>
    api.get<PaginatedResponse<Product>>('/products', { params }),

  getById: (id: string) =>
    api.get<ApiResponse<Product>>(`/products/${id}`),

  getByQR: (qrData: string) =>
    api.get<ApiResponse<Product>>('/products/qr', { params: { qrData } }),

  getByBarcode: (barcode: string) =>
    api.get<ApiResponse<Product>>('/products/barcode', {
      params: { barcode },
    }),

  getLowStock: () =>
    api.get<ApiResponse<Product[]>>('/products/low-stock'),

  create: (data: CreateProductRequest) =>
    api.post<ApiResponse<Product>>('/products', data),

  update: (id: string, data: Partial<CreateProductRequest>) =>
    api.put<ApiResponse<Product>>(`/products/${id}`, data),

  updateStock: (id: string, quantity: number, operation: 'add' | 'set' | 'subtract') =>
    api.patch<ApiResponse<Product>>(`/products/${id}/stock`, {
      quantity,
      operation,
    }),

  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/products/${id}`),

  getCategories: () =>
    api.get<ApiResponse<Category[]>>('/products/categories'),

  createCategory: (name: string, color?: string) =>
    api.post<ApiResponse<Category>>('/products/categories', { name, color }),

  generateQR: (id: string) =>
    api.post<ApiResponse<{ qrCode: string }>>(`/products/${id}/generate-qr`),

  bulkImport: (products: CreateProductRequest[]) =>
    api.post<ApiResponse<{ created: number; failed: number }>>(
      '/products/bulk',
      { products },
    ),

  uploadImage: async (uri: string) => {
    const formData = new FormData();
    const filename = uri.split('/').pop() || 'image.jpg';
    
    if (Platform.OS === 'web') {
      const response = await fetch(uri);
      const blob = await response.blob();
      formData.append('image', blob, filename);
    } else {
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;
      formData.append('image', { uri, name: filename, type } as any);
    }

    return api.post<ApiResponse<{ url: string }>>('/upload/image', formData, {
      headers: {
        'Content-Type': undefined,
      },
      transformRequest: (data, headers) => {
        // Ensure Axios doesn't override undefined back to application/json
        if (headers && headers['Content-Type'] === 'application/json') {
           delete headers['Content-Type'];
        }
        return data;
      },
    });
  },
};
