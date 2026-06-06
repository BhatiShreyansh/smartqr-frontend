import { CartItem } from '../types/order.types';

/**
 * Generate QR data string for a product
 */
export const generateQRData = (
  productId: string,
  shopId: string,
  sku: string,
): string => {
  return JSON.stringify({ productId, shopId, sku, type: 'product' });
};

/**
 * Calculate GST amount from price and rate
 */
export const calculateGST = (
  price: number,
  gstRate: number,
  inclusive = false,
): { baseAmount: number; gstAmount: number; totalAmount: number } => {
  if (inclusive) {
    const baseAmount = (price * 100) / (100 + gstRate);
    const gstAmount = price - baseAmount;
    return {
      baseAmount: Math.round(baseAmount * 100) / 100,
      gstAmount: Math.round(gstAmount * 100) / 100,
      totalAmount: price,
    };
  }
  const gstAmount = (price * gstRate) / 100;
  return {
    baseAmount: price,
    gstAmount: Math.round(gstAmount * 100) / 100,
    totalAmount: Math.round((price + gstAmount) * 100) / 100,
  };
};

/**
 * Calculate cart totals
 */
export const calculateCartTotals = (
  items: CartItem[]
) => {
  let subtotal = 0;
  let taxAmount = 0;
  let computedDiscount = 0;

  items.forEach(item => {
    const safePrice = Number(item.price) || 0;
    const safeQty = Number(item.qty) || 1;
    const safeGst = Number(item.gstRate) || 0;
    const maxDiscountPercent = Number(item.maxDiscountPercent) || 0;
    const isDiscountApplied = item.isDiscountApplied || false;

    // Base total for this item
    const itemBaseTotal = safePrice * safeQty;
    subtotal += itemBaseTotal;

    // Item discount
    const itemDiscount = isDiscountApplied ? (itemBaseTotal * maxDiscountPercent) / 100 : 0;
    computedDiscount += itemDiscount;

    // Item GST (calculated on discounted amount)
    const discountedItemTotal = itemBaseTotal - itemDiscount;
    const gst = calculateGST(discountedItemTotal, safeGst);
    taxAmount += gst.gstAmount;
  });

  const totalAmount = subtotal + taxAmount - computedDiscount;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    discountAmount: Math.round(computedDiscount * 100) / 100,
    totalAmount: Math.round(totalAmount),
  };
};

/**
 * Generate a unique invoice number
 */
export const generateInvoiceNumber = (
  prefix: string,
  counter: number,
): string => {
  return `${prefix}${String(counter).padStart(5, '0')}`;
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  delay: number,
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Group array by a key
 */
export const groupBy = <T>(
  array: T[],
  getKey: (item: T) => string,
): Record<string, T[]> => {
  return array.reduce((result, item) => {
    const key = getKey(item);
    if (!result[key]) result[key] = [];
    result[key].push(item);
    return result;
  }, {} as Record<string, T[]>);
};

/**
 * Get percentage change between two values
 */
export const getPercentageChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100 * 10) / 10;
};

/**
 * Clamp a value between min and max
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

/**
 * Sleep utility for async delays
 */
export const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));
