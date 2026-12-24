import { createSlice } from '@reduxjs/toolkit';

// Second slice Redux pour les notifications toast globales (Séance 6 - Challenge 3)
const initialState = {
  message: '',
  type: 'success',
  visible: false
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (state, action) => {
      state.message = action.payload.message;
      state.type = action.payload.type || 'success';
      state.visible = true;
    },
    hideToast: (state) => {
      state.visible = false;
      state.message = '';
    }
  }
});

export const { showToast, hideToast } = uiSlice.actions;
export default uiSlice.reducer;
