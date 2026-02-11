import { createSlice } from '@reduxjs/toolkit';

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    currentLocation: null,
    tracking: false,
    error: null,
  },
  reducers: {
    setCurrentLocation: (state, action) => {
      state.currentLocation = action.payload;
    },
    startTracking: (state) => {
      state.tracking = true;
    },
    stopTracking: (state) => {
      state.tracking = false;
    },
    setLocationError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { 
  setCurrentLocation, 
  startTracking, 
  stopTracking, 
  setLocationError 
} = locationSlice.actions;

export default locationSlice.reducer;
