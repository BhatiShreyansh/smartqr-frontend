import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, LoginRequest, RegisterRequest } from '../../types/auth.types';
import { authApi } from '../../api/auth.api';
import { StorageService } from '../../utils/storage';

const initialState: AuthState = {
  user: null,
  shop: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (data: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authApi.login(data);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        axiosError.response?.data?.message ?? 'Login failed',
      );
    }
  },
);

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (data: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await authApi.register(data);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(
        axiosError.response?.data?.message ?? 'Registration failed',
      );
    }
  },
);

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout();
  } catch {
    // Ignore logout API errors
  }
  StorageService.clearAll();
});

export const getMeThunk = createAsyncThunk(
  'auth/getMe',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.getMe();
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed');
    }
  },
);

export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async (phone: string, { rejectWithValue }) => {
    try {
      const response = await authApi.forgotPassword(phone);
      return response.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to send OTP');
    }
  },
);

export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async (
    data: { phone: string; otp: string; newPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authApi.resetPassword(data.phone, data.otp, data.newPassword);
      return response.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Password reset failed');
    }
  },
);

export const hydrateAuthThunk = createAsyncThunk(
  'auth/hydrate',
  async (_, { rejectWithValue }) => {
    try {
      const accessToken = await StorageService.getAccessToken();
      const refreshToken = await StorageService.getRefreshToken();
      const user = await StorageService.getUser();
      const shop = await StorageService.getShop();
      
      if (accessToken && user && shop) {
        return { accessToken, refreshToken, user, shop };
      }
      return rejectWithValue('No session found');
    } catch {
      return rejectWithValue('Hydration failed');
    }
  }
);

export const updateProfileThunk = createAsyncThunk(
  'auth/updateProfile',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await authApi.updateProfile(name);
      return response.data.data; // returns User
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to update profile');
    }
  }
);

export const updateShopThunk = createAsyncThunk(
  'auth/updateShop',
  async (data: { name?: string; upiId?: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.updateShop(data);
      return response.data.data; // returns Shop
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Failed to update shop');
    }
  }
);

export const googleLoginThunk = createAsyncThunk(
  'auth/googleLogin',
  async (idToken: string, { rejectWithValue }) => {
    try {
      const response = await authApi.googleLogin(idToken);
      // It can return 206 (Partial Content / requiresDetails) or 200
      return response.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Google Login failed');
    }
  }
);

export const googleCompleteRegistrationThunk = createAsyncThunk(
  'auth/googleCompleteRegistration',
  async (data: any, { rejectWithValue }) => {
    try {
      const response = await authApi.googleCompleteRegistration(data);
      return response.data.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(axiosError.response?.data?.message ?? 'Google Registration failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    setTokens: (
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      StorageService.setAccessToken(action.payload.accessToken);
      StorageService.setRefreshToken(action.payload.refreshToken);
    },
  },
  extraReducers: builder => {
    // Login
    builder
      .addCase(loginThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.shop = action.payload.shop;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        StorageService.setAccessToken(action.payload.accessToken);
        StorageService.setRefreshToken(action.payload.refreshToken);
        StorageService.setUser(action.payload.user);
        StorageService.setShop(action.payload.shop);
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(registerThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.shop = action.payload.shop;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        StorageService.setAccessToken(action.payload.accessToken);
        StorageService.setRefreshToken(action.payload.refreshToken);
        StorageService.setUser(action.payload.user);
        StorageService.setShop(action.payload.shop);
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Logout
    builder.addCase(logoutThunk.fulfilled, state => {
      state.user = null;
      state.shop = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
    });

    // Google Auth Extra Cases
    builder
      .addCase(googleLoginThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleLoginThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const resData = action.payload.data;
        // If requireDetails is false, they are fully logged in
        if (!resData.requireDetails) {
          state.isAuthenticated = true;
          state.user = resData.user;
          state.shop = resData.shop;
          state.accessToken = resData.accessToken;
          state.refreshToken = resData.refreshToken;
          StorageService.setAccessToken(resData.accessToken);
          StorageService.setRefreshToken(resData.refreshToken);
          StorageService.setUser(resData.user);
          StorageService.setShop(resData.shop);
        }
      })
      .addCase(googleLoginThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(googleCompleteRegistrationThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleCompleteRegistrationThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.shop = action.payload.shop;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        StorageService.setAccessToken(action.payload.accessToken);
        StorageService.setRefreshToken(action.payload.refreshToken);
        StorageService.setUser(action.payload.user);
        StorageService.setShop(action.payload.shop);
      })
      .addCase(googleCompleteRegistrationThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // GetMe
    builder.addCase(getMeThunk.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.shop = action.payload.shop;
      StorageService.setUser(action.payload.user);
      StorageService.setShop(action.payload.shop);
    });

    // Hydrate
    builder.addCase(hydrateAuthThunk.fulfilled, (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.shop = action.payload.shop;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    });

    // Update Profile
    builder.addCase(updateProfileThunk.fulfilled, (state, action) => {
      state.user = action.payload;
      StorageService.setUser(action.payload);
    });

    // Update Shop
    builder.addCase(updateShopThunk.fulfilled, (state, action) => {
      state.shop = action.payload;
      StorageService.setShop(action.payload);
    });
  },
});

export const { clearError, setTokens } = authSlice.actions;
export default authSlice.reducer;
