/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaFilter, FaThLarge } from 'react-icons/fa';
import API from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Pagination from '../components/Pagination.jsx';

/**
 * ProductsPage
 * Displays the complete catalog with searching capabilities, interactive category filters,
 * and a grid representation of the ShopNow products database.
 */
export default function ProductsPage() {
  const [productsList, setProductsList] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Load search query and category selections from router parameters
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || 'All';
  const urlPage = parseInt(searchParams.get('page')) || 1;

  // State handles to capture local keystrokes before search update trigger
  const [localSearch, setLocalSearch] = useState(currentSearch);

  /**
   * Sync search keystrokes when URL search details shift
   */
  useEffect(() => {
    setLocalSearch(currentSearch);
  }, [currentSearch]);

  /**
   * Fetch Products from Express
   * Executes API calls to `/products` appending filters for category or search strings.
   */
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const params = { page: urlPage };
        if (currentSearch) params.search = currentSearch;
        if (currentCategory && currentCategory !== 'All') params.category = currentCategory;

        const response = await API.get('/products', { params });
        // The backend now sorts by stock automatically, so we don't need to re-sort.
        const productsData = response.data.products || [];
        
        setProductsList(productsData);
        setTotalPages(response.data.totalPages || 1);
        setCurrentPage(response.data.currentPage || 1);
      } catch (error) {
        console.error('Error fetching catalog data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [currentSearch, currentCategory, urlPage]);

  /**
   * Handle Search Form Filter Submission
   */
  const handleLocalSearchSubmit = (e) => {
    e.preventDefault();
    if (localSearch.trim()) {
      setSearchParams({ search: localSearch.trim(), category: currentCategory, page: 1 });
    } else {
      const nextParams = { page: 1 };
      if (currentCategory !== 'All') nextParams.category = currentCategory;
      setSearchParams(nextParams);
    }
  };

  /**
   * Set Active Category filters inside routing parameters
   */
  const handleCategorySelect = (categoryName) => {
    const nextParams = { page: 1 };
    if (categoryName !== 'All') nextParams.category = categoryName;
    if (currentSearch) nextParams.search = currentSearch;
    setSearchParams(nextParams);
  };

  /**
   * Handle Pagination Clicks
   */
  const handlePageChange = (newPage) => {
    const nextParams = { page: newPage };
    if (currentSearch) nextParams.search = currentSearch;
    if (currentCategory && currentCategory !== 'All') nextParams.category = currentCategory;
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Structured category option filters
  const categories = ['All', 'Electronics', 'Furniture', 'Clothing', 'Kitchen'];

  return (
    <div className="space-y-6 pb-16" id="products-catalog-page">
      
      {/* 1. Header directory and search bar layout */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-gray-100 pb-4" id="products-page-header">
        <div className="text-left w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-800 font-display flex items-center gap-2">
            <FaThLarge className="text-blue-600 w-5 h-5" />
            <span>Discover Products</span>
          </h1>
          <p className="text-xs text-gray-400">Discover premium high-quality items curated for you.</p>
        </div>
        
        {/* Local search form layout */}
        <form 
          onSubmit={handleLocalSearchSubmit} 
          className="relative w-full md:w-80 flex-shrink-0"
          id="products-local-search-form"
        >
          <input
            type="text"
            placeholder="Search within this category..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-white border border-gray-200 pl-4 pr-10 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
            id="products-local-search-input"
          />
          <button 
            type="submit" 
            className="absolute right-3 top-2.5 text-gray-400 hover:text-blue-600 cursor-pointer"
            id="products-local-search-btn"
          >
            <FaSearch className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* 2. Main content grids split (category filters left / products right) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6" id="products-directory-core">
        
        {/* Lateral Sidebar category filters */}
        <div className="md:col-span-1 space-y-4" id="products-filters-sidebar">
          <div className="bg-white p-5 rounded-xl border border-gray-150 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2 text-gray-700">
              <FaFilter className="w-3.5 h-3.5 text-blue-500" />
              <span className="text-sm font-bold uppercase tracking-wider">Categories</span>
            </div>
            
            {/* Filter Buttons list */}
            <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-1.5 pb-2 md:pb-0" id="filter-buttons-list">
              {categories.map((cat) => {
                const isActive = currentCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => handleCategorySelect(cat)}
                    className={`px-4 py-2 text-xs md:text-sm font-semibold rounded-lg text-left transition-colors whitespace-nowrap cursor-pointer ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-xs' 
                        : 'text-gray-600 hover:bg-gray-100 hover:text-blue-600'
                    }`}
                    id={`filter-opt-${cat}`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Catalog items display Grid */}
        <div className="md:col-span-3" id="products-grid-catalog-results">
          {loading ? (
            <LoadingSpinner message="Assembling catalog coordinates..." />
          ) : productsList.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gray-150 rounded-xl p-8" id="no-products-matched">
              <div className="text-4xl text-gray-300 mb-3">🔍</div>
              <h3 className="text-lg font-bold text-gray-700">No Products Found</h3>
              <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
                We couldn't match any items with "{currentSearch || currentCategory}". Try checking your spelling or selection filters.
              </p>
              <button
                onClick={() => setSearchParams({})}
                className="mt-4 bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer"
                id="reset-catalog-filters-btn"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Showing {productsList.length} products</span>
                {currentSearch && <span>Matched search: "{currentSearch}"</span>}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4" id="catalogs-item-grid">
                {productsList.map((item) => (
                  <ProductCard key={item._id} product={item} />
                ))}
              </div>
              
              {/* Pagination Controls */}
              <Pagination 
                currentPage={currentPage} 
                totalPages={totalPages} 
                onPageChange={handlePageChange} 
              />
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
