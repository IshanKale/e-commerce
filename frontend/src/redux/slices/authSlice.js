/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createSlice } from '@reduxjs/toolkit';

/**
 * Read Initial State from LocalStorage
 * This recovers the active session (if any) when the application is booted,
 * preventing user state loss on page refreshes.
 */
const initialToken = localStorage.getItem('shopnow_token') || null;
const initialUser = (() => {
  try {
    const savedUser = localStorage.getItem('shopnow_user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    return null;
  }
})();

const initialState = {
  user: initialUser,
  token: initialToken,
  isAuthenticated: !!initialToken,
};

/**
 * Auth Slice
 * Manages local session credentials, authentication flags, and authorization scopes.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * Set User credentials in Redux and localStorage upon a successful login or registration
     */
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      localStorage.setItem('shopnow_token', token);
      localStorage.setItem('shopnow_user', JSON.stringify(user));
    },
    /**
     * Terminate user session and clear stored tokens
     */
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('shopnow_token');
      localStorage.removeItem('shopnow_user');
    },
    /**
     * Handle updates to profile credentials (e.g., when the user edits their name)
     */
    updateProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('shopnow_user', JSON.stringify(state.user));
      }
    }
  },
});

export const { setCredentials, logout, updateProfile } = authSlice.actions;
export default authSlice.reducer;
