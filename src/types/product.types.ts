export interface Category {
  _id: string;
  shopId: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  isActive: boolean;
}

export interface Product {
  _id: string;
  shopId: string;
  name: string;
  sku?: string;
  barcode?: string;
  qrCode: string;
  category?: Category | string;
  categoryName?: string;
  description?: string;
  price: number;
  mrp?: number;
  costPrice?: number;
  unit: string;
  stock: number;
  minStock: number;
  images: string[];
  isActive: boolean;
  gstRate: number;
  hsnCode?: string;
  isLowStock: boolean;
  totalSold?: number;
  maxDiscountPercent?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductState {
  products: Product[];
  lowStockProducts: Product[];
  selectedProduct: Product | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  search: string;
  selectedCategory: string | null;
}

export interface CreateProductPayload {
  name: string;
  sku?: string;
  barcode?: string;
  category?: string;
  price: number;
  mrp?: number;
  costPrice?: number;
  unit: string;
  stock: number;
  minStock: number;
  gstRate: number;
  description?: string;
  maxDiscountPercent?: number;
}
