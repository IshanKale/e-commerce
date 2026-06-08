/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

/**
 * LoadingSpinner
 * Renders a consistent, visually pleasing loading state utilizing Tailwind CSS spin utilities.
 * Supports a custom text message shown directly below the rotating ring.
 */
export default function LoadingSpinner({ message = 'Loading, please wait...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] py-12 px-4" id="loading-spinner-container">
      {/* Spinning Ring */}
      <div 
        className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"
        id="loading-spinner-indicator"
      ></div>
      {/* Supporting text description */}
      {message && (
        <p className="mt-4 text-sm text-gray-500 font-medium font-sans" id="loading-spinner-message">
          {message}
        </p>
      )}
    </div>
  );
}
