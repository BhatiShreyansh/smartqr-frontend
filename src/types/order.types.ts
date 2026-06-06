export interface CartItem {
  productId: string;
  name: string;
  sku?: string;
  price: number;
  qty: number;
  discount: number;
  gstRate: number;
  unit: string;
  stock: number;
  qrCode: string;
  total: number; // (price * qty) - discount
  maxDiscountPercent?: number;
  isDiscountApplied?: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku?: string;
  qty: number;
  price: number;
  discount: number;
  gstRate: number;
  gstAmount: number;
  total: number;
}

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'credit' | 'split';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'returned';

export interface Order {
  _id: string;
  shopId: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  staffId: string;
  staffName?: string;
  notes?: string;
  cashReceived?: number;
  changeReturned?: number;
  upiRef?: string;
  createdAt: string;
}

export interface CartState {
  items: CartItem[];
  customerId: string | null;
  customerName: string | null;
  discountAmount: number;
  discountType: 'amount' | 'percentage';
  notes: string;
  subtotal: number;
  taxAmount: number;
  total: number;
}

export interface CreateOrderPayload {
  items: { productId: string; qty: number; price: number; discount?: number }[];
  paymentMethod: PaymentMethod;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  discountAmount?: number;
  notes?: string;
  cashReceived?: number;
}
