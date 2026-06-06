export interface Customer {
  _id: string;
  shopId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  totalPurchases: number;
  outstandingBalance: number;
  creditLimit: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
}

export type KhataType = 'credit' | 'debit';

export interface KhataTransaction {
  _id: string;
  shopId: string;
  customerId: string;
  type: KhataType;
  amount: number;
  description: string;
  orderId?: string;
  balanceAfter: number;
  createdBy: string;
  createdAt: string;
}

export interface CustomerState {
  customers: Customer[];
  selectedCustomer: Customer | null;
  isLoading: boolean;
  error: string | null;
  total: number;
}
