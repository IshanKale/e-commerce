/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createSlice } from '@reduxjs/toolkit';

/**
 * Helper to retrieve stored wishlist from LocalStorage on initialization
 */
const loadWishlistFromStorage = () => {
  try {
    const savedWishlist = localStorage.getItem('shopnow_wishlist');
    return savedWishlist ? JSON.parse(savedWishlist) : { items: [] };
  } catch (error) {
    return { items: [] };
  }
};

const initialState = loadWishlistFromStorage();

/**
 * Wishlist Slice
 * Manages user's saved items, with instant persistent serialization to localStorage.
 */
const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    /**
     * Add a product to the wishlist if it isn't listed already
     */
    addToWishlist: (state, action) => {
      const product = action.payload;
      const exists = state.items.some((item) => item._id === product._id);
      if (!exists) {
        state.items.push(product);
        localStorage.setItem('shopnow_wishlist', JSON.stringify({ items: state.items }));
      }
    },
    /**
     * Remove a product from the wishlist
     */
    removeFromWishlist: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item._id !== productId);
      localStorage.setItem('shopnow_wishlist', JSON.stringify({ items: state.items }));
    },
  },
});

export const { addToWishlist, removeFromWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
