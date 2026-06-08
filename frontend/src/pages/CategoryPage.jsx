/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaAngleDoubleRight, FaArrowLeft, FaThLarge } from 'react-icons/fa';
import API from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Pagination from '../components/Pagination.jsx';

/**
 * CategoryPage
 * Simple public landing directory matching specific product category branches.
 * Extracts path parameters `:categoryName` and fetches related records directly from backend API.
 */
export default function CategoryPage() {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlPage = parseInt(searchParams.get('page')) || 1;

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  /**
   * Fetch category-specific products
   * Queries the database specifically appending target category limits.
   */
  useEffect(() => {
    const fetchCategoryList = async () => {
      try {
        setLoading(true);
        const response = await API.get('/products', {
          params: { category: categoryName, page: urlPage }
        });
        const productsData = response.data.products || [];
        setProducts(productsData);
        setTotalPages(response.data.totalPages || 1);
        setCurrentPage(response.data.currentPage || 1);
      } catch (error) {
        console.error('Error loading category lists:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryList();
  }, [categoryName, urlPage]);

  return (
    <div className="space-y-6 pb-20 text-left" id="category-catalog-stage">
      
      {/* Return home back actions controller link */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-600 transition cursor-pointer"
          id="category-back-btn"
        >
          <FaArrowLeft className="w-3 h-3" />
          <span>Back</span>
        </button>

        {/* Short directory locator route text */}
        <div className="text-xs text-gray-400 flex items-center gap-1">
          <Link to="/products" className="hover:text-blue-500">Products</Link>
          <FaAngleDoubleRight className="w-2.5" />
          <span className="font-semibold text-gray-600 uppercase tracking-wider">{categoryName}</span>
        </div>
      </div>

      {/* Directory Title */}
      <div className="border-b border-gray-150 pb-3" id="category-page-header">
        <h1 className="text-2xl font-black text-gray-800 font-display flex items-center gap-2">
          <FaThLarge className="text-blue-600 w-5 h-5" />
          <span>Category: {categoryName}</span>
        </h1>
        <p className="text-xs text-gray-400">Showing specialized consumer {categoryName} essentials listings.</p>
      </div>

      {/* Grid listing content renderer map */}
      {loading ? (
        <LoadingSpinner message={`Refining categorized list for ${categoryName}`} />
      ) : products.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center max-w-md mx-auto shadow-sm" id="category-empty-panel">
          <div className="text-3xl mb-3">🕳️</div>
          <h2 className="text-lg font-bold text-gray-750 font-display">No items listings located</h2>
          <p className="text-sm text-gray-400 mt-1">
            We haven't uploaded products inside the "{categoryName}" category segment yet. Please verify other categories catalog.
          </p>
          <button
            onClick={() => navigate('/products')}
            className="mt-6 bg-blue-600 text-white font-semibold text-xs px-5 py-2 rounded-lg hover:bg-blue-700 cursor-pointer"
          >
            All Products Directory
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-gray-400 font-medium">Matched {products.length} design options for you</div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6" id="product-category-row">
            {products.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>

          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={(page) => {
              setSearchParams({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
          />
        </div>
      )}

    </div>
  );
}
