import { NavigatorScreenParams } from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  OTP: { phone: string; type: 'register' | 'forgot' };
  ForgotPassword: { phone?: string };
  CompleteGoogleProfile: { uid: string; email: string; name: string };
};

// Dashboard Stack
export type DashboardStackParamList = {
  DashboardHome: undefined;
  DailySales: { date?: string };
  ExpenseList: undefined;
  AddExpense: undefined;
};

// Billing Stack
export type BillingStackParamList = {
  Billing: undefined;
  Cart: undefined;
  Payment: undefined;
  BillSuccess: { orderId: string; invoiceNumber: string };
  InvoicePreview: { orderId: string };
};

// Product Stack
export type ProductStackParamList = {
  ProductList: undefined;
  AddProduct: { productId?: string };
  ProductDetail: { productId: string };
  QRGenerator: { productId: string };
};

// Customer Stack
export type CustomerStackParamList = {
  CustomerList: undefined;
  AddCustomer: { customerId?: string };
  CustomerDetail: { customerId: string };
  Khata: { customerId: string; customerName: string };
};

// Invoice Stack
export type InvoiceStackParamList = {
  InvoiceList: undefined;
  InvoiceDetail: { orderId: string };
};

// Staff Stack
export type StaffStackParamList = {
  StaffList: undefined;
  AddStaff: { staffId?: string };
};

// Analytics Stack
export type AnalyticsStackParamList = {
  Analytics: undefined;
  Reports: undefined;
};

// Settings Stack
export type SettingsStackParamList = {
  Settings: undefined;
  EditProfile: undefined;
};

// Main Tab
export type MainTabParamList = {
  DashboardTab: NavigatorScreenParams<DashboardStackParamList>;
  BillingTab: NavigatorScreenParams<BillingStackParamList>;
  ProductsTab: NavigatorScreenParams<ProductStackParamList>;
  CustomersTab: NavigatorScreenParams<CustomerStackParamList>;
  More: NavigatorScreenParams<SettingsStackParamList>;
};

// More Stack (drawer/modal nav)
export type MoreStackParamList = {
  MoreMenu: undefined;
  InvoicesTab: NavigatorScreenParams<InvoiceStackParamList>;
  StaffTab: NavigatorScreenParams<StaffStackParamList>;
  AnalyticsTab: NavigatorScreenParams<AnalyticsStackParamList>;
  Notifications: undefined;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

// Root
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};
