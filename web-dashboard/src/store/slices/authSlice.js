import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';

const initialState = {
  token: localStorage.getItem('authToken'),
  user: null,
  isAuthenticated: Boolean(localStorage.getItem('authToken')),
  loading: false,
  error: null
};

export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const response = await authAPI.login(email, password);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Login failed');
  }
});
export const logoutAsync = createAsyncThunk('auth/logoutAsync', async (_, { rejectWithValue }) => {
  try {
    const response = await authAPI.logout();
    return response;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Logout failed');
  }
});

export const verifyAuth = createAsyncThunk('auth/verify', async (_, { rejectWithValue }) => {
  try {
    const response = await authAPI.verify();
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Token validation failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      localStorage.removeItem('authToken');
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        localStorage.setItem('authToken', action.payload.token);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(verifyAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(verifyAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(verifyAuth.rejected, (state) => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('authToken');
      });
    // Additional logout cases
    builder
      .addCase(logoutAsync.fulfilled, (state) => {
        // Clear client state after server-side logout
        localStorage.removeItem('authToken');
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutAsync.rejected, (state, action) => {
        state.error = action.payload || 'Logout failed';
      });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
