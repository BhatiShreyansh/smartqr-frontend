import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ProductState, Product, Category } from '../../types/product.types';
import { productApi } from '../../api/product.api';

const initialState: ProductState = {
  products: [],
  selectedProduct: null,
  categories: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: null,
  page: 1,
  hasMore: true,
  totalCount: 0,
};

export const fetchProducts = createAsyncThunk(
  'product/fetchProducts',
  async (
    params: { page?: number; search?: string; category?: string; reset?: boolean },
    { rejectWithValue },
  ) => {
    try {
      const response = await productApi.getProducts({
        page: params.page ?? 1,
        limit: 20,
        search: params.search,
        category: params.category,
      });
      return { 
        items: response.data.data, 
        pagination: response.data.pagination,
        reset: params.reset ?? false 
      };
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchCategories = createAsyncThunk(
  'product/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productApi.getCategories();
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const fetchProductById = createAsyncThunk(
  'product/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await productApi.getById(id);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const addProductThunk = createAsyncThunk(
  'product/addProduct',
  async (data: Omit<Product, '_id' | 'shopId' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      const response = await productApi.create(data as any);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string; errors?: any[] } } };
      const data = axiosError.response?.data;
      if (data?.errors && data.errors.length > 0) {
        const errStr = data.errors.map(e => `${e.field}: ${e.message}`).join('\n');
        return rejectWithValue(errStr);
      }
      return rejectWithValue(data?.message ?? 'Failed to add product');
    }
  },
);

export const updateProductThunk = createAsyncThunk(
  'product/updateProduct',
  async ({ id, data }: { id: string; data: Partial<Product> }, { rejectWithValue }) => {
    try {
      const response = await productApi.update(id, data as any);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string; errors?: any[] } } };
      const resData = axiosError.response?.data;
      if (resData?.errors && resData.errors.length > 0) {
        return rejectWithValue(resData.errors.map(e => `${e.field}: ${e.message}`).join('\n'));
      }
      return rejectWithValue(resData?.message ?? 'Failed to update product');
    }
  }
);

export const deleteProductThunk = createAsyncThunk(
  'product/deleteProduct',
  async (id: string, { rejectWithValue }) => {
    try {
      await productApi.delete(id);
      return id;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to delete product');
    }
  }
);

export const updateStockThunk = createAsyncThunk(
  'product/updateStock',
  async (
    { id, quantity, operation }: { id: string; quantity: number; operation: 'add' | 'set' | 'subtract' },
    { rejectWithValue }
  ) => {
    try {
      const response = await productApi.updateStock(id, quantity, operation);
      return { id, stock: response.data.data.stock };
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to update stock');
    }
  }
);

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    clearSelectedProduct: state => {
      state.selectedProduct = null;
    },
    addProductToList: (state, action: PayloadAction<Product>) => {
      state.products.unshift(action.payload);
    },
    updateProductInList: (state, action: PayloadAction<Product>) => {
      const index = state.products.findIndex(p => p._id === action.payload._id);
      if (index >= 0) state.products[index] = action.payload;
    },
    removeProductFromList: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter(p => p._id !== action.payload);
    },
    addCategoryToList: (state, action: PayloadAction<Category>) => {
      state.categories.push(action.payload);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.reset) {
          state.products = action.payload.items;
        } else {
          state.products = [...state.products, ...action.payload.items];
        }
        state.totalCount = action.payload.pagination?.total || 0;
        state.page = action.payload.pagination?.page || 1;
        state.hasMore = action.payload.pagination?.hasNextPage || false;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder.addCase(fetchCategories.fulfilled, (state, action) => {
      state.categories = action.payload;
    });

    builder
      .addCase(fetchProductById.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(addProductThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(addProductThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products.unshift(action.payload);
      })
      .addCase(addProductThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(updateProductThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(updateProductThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.products.findIndex(p => p._id === action.payload._id);
        if (index >= 0) {
          state.products[index] = action.payload;
        }
        if (state.selectedProduct?._id === action.payload._id) {
          state.selectedProduct = action.payload;
        }
      })
      .addCase(updateProductThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(deleteProductThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(deleteProductThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = state.products.filter(p => p._id !== action.payload);
        if (state.selectedProduct?._id === action.payload) {
          state.selectedProduct = null;
        }
      })
      .addCase(deleteProductThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(updateStockThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(updateStockThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.products.findIndex(p => p._id === action.payload.id);
        if (index >= 0) {
          state.products[index].stock = action.payload.stock;
        }
        if (state.selectedProduct?._id === action.payload.id) {
          state.selectedProduct.stock = action.payload.stock;
        }
      })
      .addCase(updateStockThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  clearSelectedProduct,
  addProductToList,
  updateProductInList,
  removeProductFromList,
  addCategoryToList,
} = productSlice.actions;

export default productSlice.reducer;
