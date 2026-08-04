import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { alertAPI } from '../../services/api';

// Async thunks
export const createAlert = createAsyncThunk(
  'alert/create',
  async (alertData, { rejectWithValue }) => {
    try {
      const data = await alertAPI.createAlert(alertData);
      return data.data.alert;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create alert');
    }
  }
);

export const fetchAlerts = createAsyncThunk(
  'alert/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await alertAPI.getAlerts();
      return data.data.alerts;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch alerts');
    }
  }
);

export const cancelAlert = createAsyncThunk(
  'alert/cancel',
  async (alertId, { rejectWithValue }) => {
    try {
      const data = await alertAPI.cancelAlert(alertId);
      return data.data.alert;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel alert');
    }
  }
);

const alertSlice = createSlice({
  name: 'alert',
  initialState: {
    alerts: [],
    currentAlert: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentAlert: (state) => {
      state.currentAlert = null;
    },
  },
  extraReducers: (builder) => {
    // Create alert
    builder.addCase(createAlert.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createAlert.fulfilled, (state, action) => {
      state.loading = false;
      state.currentAlert = action.payload;
      state.alerts.unshift(action.payload);
    });
    builder.addCase(createAlert.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Fetch alerts
    builder.addCase(fetchAlerts.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAlerts.fulfilled, (state, action) => {
      state.loading = false;
      state.alerts = action.payload;
    });
    builder.addCase(fetchAlerts.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Cancel alert
    builder.addCase(cancelAlert.fulfilled, (state, action) => {
      const index = state.alerts.findIndex(a => a.id === action.payload.id);
      if (index !== -1) {
        state.alerts[index] = action.payload;
      }
    });
  },
});

export const { clearCurrentAlert } = alertSlice.actions;
export default alertSlice.reducer;
