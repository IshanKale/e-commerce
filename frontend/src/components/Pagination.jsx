/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-2 mt-8 mb-4" id="pagination-controller">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
        title="Previous Page"
      >
        <FaChevronLeft className="w-3 h-3" />
      </button>

      {Array.from({ length: totalPages }).map((_, idx) => {
        const page = idx + 1;
        // Simple logic to show max 5 buttons (skip others with ellipsis in production, but for MVP just show all)
        return (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-9 h-9 rounded-lg font-bold text-xs transition-colors shadow-sm cursor-pointer ${
              currentPage === page
                ? 'bg-blue-600 text-white border border-blue-700'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
        title="Next Page"
      >
        <FaChevronRight className="w-3 h-3" />
      </button>
    </div>
  );
}
