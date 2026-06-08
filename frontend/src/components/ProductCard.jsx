/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaStar, FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import { addToCart } from '../redux/slices/cartSlice.js';
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice.js';
import toast from 'react-hot-toast';

/**
 * ProductCard
 * Renders individual product summaries. Allows user to add to cart directly,
 * toggle wishlist status, see star reviews, and click to visit product catalog details.
 */
export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Get wishlist items from state to check if currently Liked
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const isWishlisted = wishlistItems.some((item) => item._id === product._id);

  /**
   * Add Item to Active Redux Cart
   * Dispatches the item to store and presents a success message.
   */
  const handleAddToCart = (e) => {
    e.stopPropagation(); // Avoid triggering details navigation
    
    // Check stock status
    if (!product.inStock) {
      toast.error('Out of Stock');
      return;
    }
    
    dispatch(addToCart({ ...product, quantity: 1 }));
    toast.success(`${product.name} added to cart!`);
  };

  /**
   * Toggle Favorites status
   * Appends or dismisses item from wishlist store state.
   */
  const handleWishlistToggle = (e) => {
    e.stopPropagation(); // Avoid triggering details navigation
    
    if (isWishlisted) {
      dispatch(removeFromWishlist(product._id));
      toast.success('Removed from wishlist');
    } else {
      dispatch(addToWishlist(product));
      toast.success('Added to wishlist');
    }
  };

  /**
   * Navigate to Item detail page on parent card tap
   */
  const handleCardClick = () => {
    navigate(`/products/${product._id}`);
  };

  // Convert reviews rating safely
  const ratingValue = product.rating || 0;
  const numReviews = product.numReviews || 0;

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-slate-350 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
      id={`product-card-${product._id}`}
    >
      
      {/* Product Image and Wishlist Heart Trigger Container */}
      <div className="relative pt-[100%] bg-slate-50 flex items-center justify-center overflow-hidden rounded-xl m-2 border border-slate-100">
        <img 
          src={product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'} 
          alt={product.name}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${!product.inStock ? 'grayscale opacity-70' : ''}`}
          id={`product-image-${product._id}`}
        />

        {!product.inStock && (
          <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px] flex items-center justify-center z-10 pointer-events-none">
            <span className="bg-red-600/90 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-lg backdrop-blur-md transform -rotate-12 border border-red-400/30">Out of Stock</span>
          </div>
        )}
        
        {/* Wishlist toggle button */}
        {isAuthenticated && (
          <button
            onClick={handleWishlistToggle}
            className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white text-slate-450 hover:text-red-500 transition-all shadow-sm cursor-pointer border border-slate-100"
            id={`product-wishlist-toggle-${product._id}`}
            title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? (
              <FaHeart className="w-3.5 h-3.5 text-red-500 fill-current" />
            ) : (
              <FaRegHeart className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        {/* Category sticker */}
        {product.category && (
          <span 
            className="absolute bottom-2.5 left-2.5 bg-white/90 backdrop-blur-xs text-slate-800 text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-md border border-slate-100 shadow-sm"
            id={`product-category-sticker-${product._id}`}
          >
            {product.category}
          </span>
        )}
      </div>

      {/* Product Description Details */}
      <div className="p-4 pt-1 flex flex-col flex-1" id={`product-info-${product._id}`}>
        
        {/* Shortened Product Name */}
        <h4 
          className="text-sm font-bold text-slate-800 line-clamp-2 hover:text-blue-600 transition-colors mb-1 min-h-[40px] leading-snug"
          id={`product-headline-${product._id}`}
        >
          {product.name}
        </h4>

        {/* Reviews dynamic score banner */}
        <div className="flex items-center gap-1.5 mb-2.5" id={`product-reviews-${product._id}`}>
          {numReviews === 0 ? (
            <span className="text-[10px] font-bold text-slate-400">No ratings yet</span>
          ) : (
            <>
              <div className="flex text-amber-400 text-xs gap-0.5">
                {Array.from({ length: 5 }).map((_, index) => {
                  const starValue = index + 1;
                  return (
                    <FaStar 
                      key={index} 
                      className={starValue <= ratingValue ? 'fill-current' : 'text-slate-200'} 
                    />
                  );
                })}
              </div>
              <span className="text-[10px] font-bold text-slate-450">{ratingValue} ({numReviews})</span>
            </>
          )}
        </div>

        {/* Pricing Layout and Stock banner */}
        <div className="mt-auto flex items-end justify-between" id={`product-actions-block-${product._id}`}>
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">Price</span>
            <span className="text-base font-extrabold text-slate-900 font-display">
              ₹{product.price?.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Checkout/Add button or Sold-out state */}
          {!product.inStock ? (
            <span className="text-xs font-bold px-2.5 py-1 bg-red-50 text-red-600 border border-red-100 rounded-lg">
              Sold out
            </span>
          ) : (
            <button
              onClick={handleAddToCart}
              className="flex items-center gap-1 bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-xs cursor-pointer"
              id={`product-btn-add-${product._id}`}
            >
              <FaShoppingCart className="w-3 h-3" />
              <span>Add</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
}
