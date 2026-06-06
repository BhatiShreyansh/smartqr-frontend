import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { OrderState, Order } from '../../types/order.types';
import { orderApi } from '../../api/order.api';
import { CreateOrderPayload } from '../../types/order.types';

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
  page: 1,
  hasMore: true,
  dailyTotal: 0,
  dailyOrderCount: 0,
};

export const createOrderThunk = createAsyncThunk(
  'order/createOrder',
  async (payload: CreateOrderPayload, { rejectWithValue }) => {
    try {
      const response = await orderApi.createOrder(payload);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create order',
      );
    }
  },
);

export const fetchOrders = createAsyncThunk(
  'order/fetchOrders',
  async (
    params: { page?: number; reset?: boolean; status?: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await orderApi.getOrders({ page: params.page ?? 1, limit: 20, status: params.status });
      return { ...response.data.data, reset: params.reset ?? false };
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchDailyOrders = createAsyncThunk(
  'order/fetchDailyOrders',
  async (date: string | undefined, { rejectWithValue }) => {
    try {
      const response = await orderApi.getDailyOrders(date);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchOrderById = createAsyncThunk(
  'order/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await orderApi.getById(id);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload;
    },
    clearError: state => {
      state.error = null;
    },
    addOrderToList: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
      state.dailyTotal += action.payload.totalAmount;
      state.dailyOrderCount += 1;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrders.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.reset) {
          state.orders = action.payload.items;
        } else {
          state.orders = [...state.orders, ...action.payload.items];
        }
        state.page = action.payload.page;
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder.addCase(fetchDailyOrders.fulfilled, (state, action) => {
      state.dailyTotal = action.payload.summary.total;
      state.dailyOrderCount = action.payload.summary.count;
    });

    builder
      .addCase(fetchOrderById.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(createOrderThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrderThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
        state.orders.unshift(action.payload);
        state.dailyTotal += action.payload.total;
        state.dailyOrderCount += 1;
      })
      .addCase(createOrderThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setCurrentOrder, clearError, addOrderToList } = orderSlice.actions;
export default orderSlice.reducer;
