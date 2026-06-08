/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * AdminRoute
 * Restricts access solely to administrators. If a logged-in user does not possess
 * the 'admin' role (or if they are not logged in at all), they are redirected back to the home page.
 */
export default function AdminRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated || !user || user.role !== 'admin') {
    // Redirect non-admins or anonymous users to homepage
    return <Navigate to="/" replace />;
  }

  // Allow admin-level route views
  return children;
}
