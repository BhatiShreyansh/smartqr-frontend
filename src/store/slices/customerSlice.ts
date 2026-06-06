import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { CustomerState, Customer, KhataTransaction } from '../../types/customer.types';
import { customerApi } from '../../api/customer.api';

const initialState: CustomerState = {
  customers: [],
  selectedCustomer: null,
  khataTransactions: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  page: 1,
  hasMore: true,
};

export const fetchCustomers = createAsyncThunk(
  'customer/fetchCustomers',
  async (
    params: { page?: number; search?: string; reset?: boolean },
    { rejectWithValue },
  ) => {
    try {
      const response = await customerApi.getCustomers({
        page: params.page ?? 1,
        limit: 20,
        search: params.search,
      });
      return { 
        items: response.data.data, 
        page: response.data.pagination?.page || 1,
        hasMore: response.data.pagination?.hasNextPage || false,
        reset: params.reset ?? false 
      };
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchCustomerById = createAsyncThunk(
  'customer/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await customerApi.getById(id);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchKhata = createAsyncThunk(
  'customer/fetchKhata',
  async ({ customerId, page }: { customerId: string; page?: number }, { rejectWithValue }) => {
    try {
      const response = await customerApi.getKhata(customerId, { page, limit: 20 });
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const createCustomer = createAsyncThunk(
  'customer/create',
  async (data: { name: string; phone: string; address?: string; outstandingBalance?: number }, { rejectWithValue }) => {
    try {
      const response = await customerApi.create(data as any);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to create customer');
    }
  }
);

export const deleteCustomer = createAsyncThunk(
  'customer/delete',
  async (id: string, { rejectWithValue, dispatch }) => {
    try {
      await customerApi.delete(id);
      dispatch(fetchCustomers({ reset: true }));
      return id;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to delete');
    }
  }
);

const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearSelectedCustomer: state => {
      state.selectedCustomer = null;
      state.khataTransactions = [];
    },
    addCustomerToList: (state, action: PayloadAction<Customer>) => {
      state.customers.unshift(action.payload);
    },
    updateCustomerInList: (state, action: PayloadAction<Customer>) => {
      const index = state.customers.findIndex(c => c._id === action.payload._id);
      if (index >= 0) state.customers[index] = action.payload;
      if (state.selectedCustomer?._id === action.payload._id) {
        state.selectedCustomer = action.payload;
      }
    },
    addKhataEntry: (state, action: PayloadAction<KhataTransaction>) => {
      state.khataTransactions.unshift(action.payload);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCustomers.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.reset) {
          state.customers = action.payload.items;
        } else {
          state.customers = [...state.customers, ...action.payload.items];
        }
        state.page = action.payload.page;
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchCustomerById.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchCustomerById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedCustomer = action.payload;
      })
      .addCase(fetchCustomerById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder.addCase(fetchKhata.fulfilled, (state, action) => {
      state.khataTransactions = action.payload.items;
    });
  },
});

export const {
  setSearchQuery,
  clearSelectedCustomer,
  addCustomerToList,
  updateCustomerInList,
  addKhataEntry,
} = customerSlice.actions;
export default customerSlice.reducer;
