import { createSlice, createSelector } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  total: 0,
  itemCount: 0
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const existingItem = state.items.find(item => item.id === action.payload.id);

      if (existingItem) {
        existingItem.count += 1;
      } else {
        state.items.push({ ...action.payload, count: 1 });
      }

      state.total = state.items.reduce((sum, item) => sum + (item.count || 1), 0);
      state.itemCount = state.items.reduce((sum, item) => sum + (item.count || 1), 0);
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      state.total = state.items.reduce((sum, item) => sum + (item.count || 1), 0);
      state.itemCount = state.items.reduce((sum, item) => sum + (item.count || 1), 0);
    },

    updateCartItem: (state, action) => {
      const { id, count } = action.payload;
      const item = state.items.find(item => item.id === id);

      if (item) {
        if (count <= 0) {
          state.items = state.items.filter(item => item.id !== id);
        } else {
          item.count = count;
        }
      }

      state.total = state.items.reduce((sum, item) => sum + (item.count || 1), 0);
      state.itemCount = state.items.reduce((sum, item) => sum + (item.count || 1), 0);
    },

    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.itemCount = 0;
    }
  }
});

export const { addToCart, removeFromCart, updateCartItem, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) => state.cart.total;
export const selectCartItemCount = (state) => state.cart.itemCount;

export const selectCartItemById = createSelector(
  [selectCartItems, (state, id) => id],
  (items, id) => items.find(item => item.id === id)
);

export const selectCartTotalPrice = createSelector(
  [selectCartItems],
  (items) => items.reduce((total, item) => total + (item.price || 0) * (item.count || 1), 0)
);

export default cartSlice.reducer;
