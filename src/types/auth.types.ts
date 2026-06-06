export interface User {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'owner' | 'manager' | 'cashier';
  shopId: string;
  isActive: boolean;
  lastLogin?: string;
  fcmToken?: string;
  createdAt: string;
}

export interface Shop {
  _id: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstNumber?: string;
  phone: string;
  email?: string;
  logo?: string;
  ownerId: string;
  currency: string;
  taxRate: number;
  invoicePrefix: string;
  plan: 'free' | 'starter' | 'pro' | 'enterprise';
  planExpiry?: string;
  upiId?: string;
  isActive: boolean;
  businessType?: string;
}

export interface AuthState {
  user: User | null;
  shop: Shop | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface RegisterPayload {
  ownerName: string;
  phone: string;
  password: string;
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  businessType?: string;
}
