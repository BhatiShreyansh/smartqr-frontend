import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartState, CartItem } from '../../types/order.types';
import { Product } from '../../types/product.types';
import { Customer } from '../../types/customer.types';
import { calculateCartTotals } from '../../utils/helpers';

const initialState: CartState = {
  items: [],
  subtotal: 0,
  discountAmount: 0,
  discountPercent: 0,
  taxAmount: 0,
  totalAmount: 0,
  customerId: null,
  customer: null,
  paymentMethod: 'cash',
  amountReceived: 0,
  notes: '',
};

const recalculate = (state: CartState) => {
  const totals = calculateCartTotals(state.items);
  state.subtotal = totals.subtotal;
  state.taxAmount = totals.taxAmount;
  state.discountAmount = totals.discountAmount;
  state.totalAmount = totals.totalAmount;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      const existingIndex = state.items.findIndex(
        item => item.productId === product._id,
      );

      if (existingIndex >= 0) {
        state.items[existingIndex].qty += 1;
        state.items[existingIndex].total =
          state.items[existingIndex].qty *
          (Number(state.items[existingIndex].price) || 0);
      } else {
        const safePrice = Number(product.price) || 0;
        const safeGst = Number(product.gstRate) || 0;
        const maxDiscount = Number(product.maxDiscountPercent) || 0;
        const newItem: CartItem = {
          productId: product._id,
          name: product.name || 'Unknown Product',
          sku: product.sku,
          price: safePrice,
          qty: 1,
          gstRate: safeGst,
          discount: 0,
          unit: product.unit || 'piece',
          stock: product.stock || 0,
          qrCode: product.qrCode || '',
          total: safePrice,
          maxDiscountPercent: maxDiscount,
          isDiscountApplied: false,
        };
        state.items.push(newItem);
      }
      recalculate(state);
    },

    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        item => item.productId !== action.payload,
      );
      recalculate(state);
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) => {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter(item => item.productId !== productId);
      } else {
        const index = state.items.findIndex(
          item => item.productId === productId,
        );
        if (index >= 0) {
          state.items[index].qty = quantity;
          state.items[index].total =
            quantity * state.items[index].price;
        }
      }
      recalculate(state);
    },

    updateItemPrice: (
      state,
      action: PayloadAction<{ productId: string; price: number }>,
    ) => {
      const { productId, price } = action.payload;
      const index = state.items.findIndex(item => item.productId === productId);
      if (index >= 0) {
        state.items[index].price = price;
        state.items[index].total = state.items[index].qty * price;
      }
      recalculate(state);
    },

    toggleItemDiscount: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      const index = state.items.findIndex(item => item.productId === productId);
      if (index >= 0 && state.items[index].maxDiscountPercent && state.items[index].maxDiscountPercent! > 0) {
        state.items[index].isDiscountApplied = !state.items[index].isDiscountApplied;
      }
      recalculate(state);
    },

    setCustomer: (state, action: PayloadAction<Customer | null>) => {
      state.customer = action.payload;
      state.customerId = action.payload?._id ?? null;
    },

    setPaymentMethod: (
      state,
      action: PayloadAction<'cash' | 'upi' | 'card' | 'credit'>,
    ) => {
      state.paymentMethod = action.payload;
    },

    setAmountReceived: (state, action: PayloadAction<number>) => {
      state.amountReceived = action.payload;
    },

    setNotes: (state, action: PayloadAction<string>) => {
      state.notes = action.payload;
    },

    clearCart: () => initialState,
  },
});

export const {
  addItem,
  removeItem,
  updateQuantity,
  updateItemPrice,
  toggleItemDiscount,
  setCustomer,
  setPaymentMethod,
  setAmountReceived,
  setNotes,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
