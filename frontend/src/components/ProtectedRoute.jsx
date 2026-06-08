/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * ProtectedRoute
 * Protects client-side user routes. If a user is not authenticated,
 * it redirects them to the login page, capturing the current location so they
 * can be sent back to where they wanted to go after successful login.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect unauthenticated clients to /login, remembering where they were headed
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render children components if authorized
  return children;
}
