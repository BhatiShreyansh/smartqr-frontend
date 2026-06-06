export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  SHOP: 'shop',
  THEME: 'theme',
  ONBOARDING_DONE: 'onboarding_done',
};

export const API_BASE_URL = 'https://smartqr-backend-s6fn.onrender.com/api'; // Live Cloud Server
export const SOCKET_URL = 'https://smartqr-backend-s6fn.onrender.com';

// For local testing:
// export const API_BASE_URL = 'http://192.168.1.90:5000/api';

export const GST_RATES = [0, 5, 12, 18, 28];

export const PAYMENT_METHODS = {
  CASH: 'cash',
  UPI: 'upi',
  CARD: 'card',
  CREDIT: 'credit',
} as const;

export const UNITS = ['piece', 'kg', 'gram', 'litre', 'ml', 'box', 'dozen', 'packet', 'meter', 'other'];

export const ROLES = {
  OWNER: 'owner',
  MANAGER: 'manager',
  CASHIER: 'cashier',
} as const;

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
};
