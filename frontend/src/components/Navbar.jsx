/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaShoppingCart, FaHeart, FaUser, FaSearch, FaBars, FaTimes, FaSignOutAlt, FaShieldAlt } from 'react-icons/fa';
import { logout } from '../redux/slices/authSlice.js';
import toast from 'react-hot-toast';

/**
 * Navbar
 * Navigation component that handles search redirect, active routing highlights, 
 * user account displays, mobile design toggle states, and cart/wishlist counters.
 */
export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Get redux slices
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { totalQuantity } = useSelector((state) => state.cart);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  /**
   * Handle Search Form Submission
   * Navigates to `/products?search=query` when submitting the global search form.
   */
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  /**
   * Handle Logout Operations
   * Clears session in redux state and notifies user.
   */
  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login');
    setIsMobileMenuOpen(false);
  };

  /**
   * Helper to verify if a path is currently active in browser location
   */
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm" id="main-navigation-bar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand Link */}
          <div className="flex-shrink-0 flex items-center">
            <Link 
              to="/" 
              className="font-display font-bold text-2xl text-blue-600 tracking-tight flex items-center gap-1 italic"
              id="navbar-logo"
            >
              <span>ShopNow</span>
            </Link>
          </div>

          {/* Desktop Search Bar (Centered) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearchSubmit} className="relative w-full" id="search-form-desktop">
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 border border-transparent rounded-full pl-10 pr-4 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-800"
                id="search-input-desktop"
              />
              <button 
                type="submit" 
                className="absolute left-3.5 top-3 text-slate-400 hover:text-blue-500 transition-colors cursor-pointer"
                id="search-button-desktop"
              >
                <FaSearch className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Desktop Menu Options */}
          <div className="hidden md:flex items-center space-x-6" id="navbar-menu-desktop">
            <Link 
              to="/" 
              className={`text-sm font-semibold transition-colors ${isActive('/') ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}
              id="nav-link-home"
            >
              Home
            </Link>
            
            <Link 
              to="/products" 
              className={`text-sm font-semibold transition-colors ${isActive('/products') ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}
              id="nav-link-products"
            >
              Products
            </Link>

            {/* Wishlist Link with Item Count Badge */}
            {isAuthenticated && (
              <Link 
                to="/wishlist" 
                className={`relative p-2 transition-colors ${isActive('/wishlist') ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'}`}
                id="nav-link-wishlist"
                title="Wishlist"
              >
                <FaHeart className="w-5 h-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse" id="wishlist-badge-count">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
            )}

            {/* Shopping Cart Link with Count Badge */}
            <Link 
              to="/cart" 
              className={`relative p-2 transition-colors ${isActive('/cart') ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'}`}
              id="nav-link-cart"
              title="Shopping Cart"
            >
              <FaShoppingCart className="w-5 h-5" />
              {totalQuantity > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce shadow-sm" id="cart-badge-count">
                  {totalQuantity}
                </span>
              )}
            </Link>

            {/* Auth Conditionals */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4 border-l border-slate-200 pl-4">
                {/* Admin-only Panel Shortcut */}
                {user?.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors border border-amber-200"
                    id="nav-link-admin"
                  >
                    <FaShieldAlt className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}

                {/* Profile Path */}
                <Link 
                  to="/profile" 
                  className={`flex items-center gap-2 text-sm font-semibold transition-colors ${isActive('/profile') ? 'text-blue-600' : 'text-slate-700 hover:text-blue-600'}`}
                  id="nav-link-profile"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs border border-blue-100">
                    {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-[100px] truncate text-slate-700 font-semibold">{user?.name}</span>
                </Link>

                {/* Logout Action */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 border border-slate-200 text-slate-500 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                  id="nav-button-logout"
                >
                  <FaSignOutAlt className="w-3 h-3" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 border-l border-slate-200 pl-4" id="anon-user-actions">
                <Link 
                  to="/login" 
                  className="text-sm font-semibold px-3.5 py-2 text-slate-600 hover:text-blue-600 transition-colors"
                  id="nav-link-login"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-sm"
                  id="nav-link-register"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Hamburger Mobile Toggle Button */}
          <div className="flex items-center md:hidden" id="mobile-toggle-btn-container">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-blue-600 hover:bg-gray-100 focus:outline-none transition-colors"
              id="mobile-menu-toggle"
            >
              {isMobileMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Collapse Dropdown Navigation Panel */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white" id="mobile-dropdown-panel">
          <div className="px-4 py-3 border-b border-gray-100">
            {/* Search Input on Mobile */}
            <form onSubmit={handleSearchSubmit} className="relative w-full" id="search-form-mobile">
              <input
                type="text"
                placeholder="Search ShopNow products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 pl-4 pr-10 py-1.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
                id="search-input-mobile"
              />
              <button 
                type="submit" 
                className="absolute right-3 top-2 text-gray-400 hover:text-blue-600"
                id="search-button-mobile"
              >
                <FaSearch className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link 
              to="/" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium ${isActive('/') ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'}`}
              id="mobile-nav-home"
            >
              Home
            </Link>
            
            <Link 
              to="/products" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium ${isActive('/products') ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'}`}
              id="mobile-nav-products"
            >
              Products
            </Link>

            {isAuthenticated && (
              <Link 
                to="/wishlist" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-md text-base font-medium ${isActive('/wishlist') ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'}`}
                id="mobile-nav-wishlist"
              >
                <div className="flex items-center gap-2">
                  <FaHeart className="w-5 h-5 text-gray-400" />
                  <span>Wishlist</span>
                </div>
                {wishlistItems.length > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
            )}

            <Link 
              to="/cart" 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-base font-medium ${isActive('/cart') ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'}`}
              id="mobile-nav-cart"
            >
              <div className="flex items-center gap-2">
                <FaShoppingCart className="w-5 h-5 text-gray-400" />
                <span>Cart</span>
              </div>
              {totalQuantity > 0 && (
                <span className="bg-blue-600 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
                  {totalQuantity}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="border-t border-gray-100 pt-3 mt-3 px-3">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-blue-100 text-blue-600 p-2 rounded-full">
                    <FaUser className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-800">{user?.name}</h4>
                    <p className="text-xs text-gray-400">{user?.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full text-center bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold py-2 rounded-md border border-amber-200 text-sm transition-colors"
                      id="mobile-nav-admin"
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full text-center bg-gray-50 hover:bg-gray-100 text-gray-750 font-semibold py-2 rounded-md text-sm transition-colors border border-gray-200"
                    id="mobile-nav-profile"
                  >
                    My Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="block w-full bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2 rounded-md text-sm transition-colors border border-red-200 cursor-pointer"
                    id="mobile-nav-logout"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-t border-gray-100 pt-4 mt-4 px-2 flex flex-col gap-2" id="mobile-anon-actions">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center bg-gray-50 text-gray-700 font-semibold py-2 rounded-md text-sm transition-colors border border-gray-200"
                  id="mobile-login"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center bg-blue-600 text-white font-semibold py-2 rounded-md text-sm transition-colors shadow-sm"
                  id="mobile-register"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
