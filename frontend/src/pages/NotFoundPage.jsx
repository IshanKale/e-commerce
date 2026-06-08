/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaExclamationTriangle } from 'react-icons/fa';

/**
 * NotFoundPage
 * Serves as a catch-all 404 template layout.
 * Shows error status indicators and hosts direct redirect buttons back to home page.
 */
export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4" id="notfound-page-stage">
      <div className="text-center space-y-6 max-w-sm" id="notfound-card">
        
        {/* Big error icon */}
        <div className="mx-auto w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center border border-red-150 shadow-sm animate-bounce">
          <FaExclamationTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-5xl font-black text-gray-900 tracking-tight font-display">404</h1>
          <h2 className="text-lg font-bold text-gray-850">Page Not Found</h2>
          <p className="text-sm text-gray-400 leading-relaxed max-w-xs mx-auto">
            The page directory you seek doesn't exist, has been deleted, or relocated to another address folder.
          </p>
        </div>

        {/* Central redirection */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-lg text-sm transition shadow-md hover:shadow-lg cursor-pointer active:scale-95"
          id="notfound-home-link"
        >
          <FaHome className="w-4 h-4" />
          <span>Back to Home Base</span>
        </Link>

      </div>
    </div>
  );
}
