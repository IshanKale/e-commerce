/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createSlice } from '@reduxjs/toolkit';

/**
 * Helper to recover cart from LocalStorage
 */
const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem('shopnow_cart');
    return savedCart ? JSON.parse(savedCart) : { items: [], totalQuantity: 0, totalPrice: 0 };
  } catch (error) {
    return { items: [], totalQuantity: 0, totalPrice: 0 };
  }
};

const initialState = loadCartFromStorage();

/**
 * Helper to recalculate aggregate values and save state to disk
 */
const recalculateAndSave = (state) => {
  let quantity = 0;
  let price = 0;
  state.items.forEach((item) => {
    quantity += item.quantity;
    price += item.price * item.quantity;
  });
  state.totalQuantity = quantity;
  state.totalPrice = price;
  localStorage.setItem('shopnow_cart', JSON.stringify(state));
};

/**
 * Cart Slice
 * Handles product selections, addition/removal of products, item count updates, and storage persistence.
 */
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    /**
     * Add a product to the cart. Increments item quantity if the product is already in the cart.
     */
    addToCart: (state, action) => {
      const product = action.payload;
      const existingItem = state.items.find((item) => item._id === product._id);
      
      if (existingItem) {
        existingItem.quantity += product.quantity || 1;
      } else {
        state.items.push({
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          description: product.description,
          category: product.category,
          quantity: product.quantity || 1,
          stock: product.stock !== undefined ? product.stock : 10,
        });
      }
      recalculateAndSave(state);
    },
    /**
     * Completely remove a product from the shopping cart
     */
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item._id !== productId);
      recalculateAndSave(state);
    },
    /**
     * Overwrite/update the quantity of a specific item in the cart
     */
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const existingItem = state.items.find((item) => item._id === productId);
      if (existingItem && quantity > 0) {
        existingItem.quantity = quantity;
      }
      recalculateAndSave(state);
    },
    /**
     * Empty the shopping cart entirely (e.g. after successful checkout)
     */
    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalPrice = 0;
      localStorage.setItem('shopnow_cart', JSON.stringify(state));
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
