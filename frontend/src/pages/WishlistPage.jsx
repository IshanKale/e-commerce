/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeart, FaTrash, FaShoppingCart, FaThList, FaAngleRight } from 'react-icons/fa';
import { removeFromWishlist } from '../redux/slices/wishlistSlice.js';
import { addToCart } from '../redux/slices/cartSlice.js';
import toast from 'react-hot-toast';

/**
 * WishlistPage
 * Connects directly to wishlist Redux slice contents to show favorited products.
 * Includes instant remove triggers and inline buying accelerators (Add to Cart).
 */
export default function WishlistPage() {
  const { items } = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /**
   * Remove item from persistent wishlist index
   */
  const handleRemoveFromWishlist = (productId, event) => {
    event.stopPropagation();
    dispatch(removeFromWishlist(productId));
    toast.success('Removed product from wishlist');
  };

  /**
   * Transfer item directly into our shopping cart
   */
  const handleAddToCart = (product, event) => {
    event.stopPropagation();
    
    if (product.stock <= 0) {
      toast.error('Out of Stock');
      return;
    }
    
    dispatch(addToCart({ ...product, quantity: 1 }));
    toast.success(`${product.name} added to cart!`);
  };

  /**
   * Handle Click action on item row redirecting user to details portal
   */
  const handleProductRedirect = (productId) => {
    navigate(`/products/${productId}`);
  };

  return (
    <div className="space-y-6 pb-20 text-left" id="wishlist-page-container">
      
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-3" id="wishlist-header">
        <h1 className="text-2xl font-bold text-gray-800 font-display flex items-center gap-1.5">
          <FaHeart className="text-red-500 w-5 h-5 animate-pulse" />
          <span>My Favorite Wishlist</span>
        </h1>
        <p className="text-xs text-gray-400">Ponder and buy everyday essentials saved for future purchases.</p>
      </div>

      {/* Conditionally render empty wishlist placeholder layout */}
      {items.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-xs" id="wishlist-empty-stage">
          <div className="text-4xl text-red-100 mb-3" id="wishlist-star-emoji">❤️</div>
          <h2 className="text-lg font-bold text-gray-750 font-display">Your Wishlist is Empty</h2>
          <p className="text-sm text-gray-450 mt-1 max-w-sm mx-auto leading-relaxed">
            Keep track of items you covet. When viewing catalog entries, tap the heart icon to save products here!
          </p>
          <Link
            to="/products"
            className="mt-6 inline-block bg-blue-600 text-white font-semibold text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition shadow-sm cursor-pointer"
            id="wishlist-browse-items-btn"
          >
            Explore Catalog Directory
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="wishlist-grid-items">
          {items.map((product) => (
            <div
              key={product._id}
              onClick={() => handleProductRedirect(product._id)}
              className="bg-white rounded-xl border border-gray-155 overflow-hidden shadow-sm hover:shadow-lg hover:border-red-200 transition-all cursor-pointer flex flex-col justify-between group h-full relative"
              id={`wishlist-record-${product._id}`}
            >
              
              {/* Product Photo display */}
              <div className="relative pt-[65%] bg-gray-50 flex items-center justify-center overflow-hidden">
                <img 
                  src={product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'} 
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                
                {/* Trashcan delete button */}
                <button
                  onClick={(e) => handleRemoveFromWishlist(product._id, e)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white text-gray-400 hover:text-red-500 hover:scale-110 shadow-md transition-all cursor-pointer"
                  id={`wishlist-remove-btn-${product._id}`}
                  title="Remove from wishlist"
                >
                  <FaTrash className="w-3.5 h-3.5" />
                </button>

                {/* Category sticker */}
                {product.category && (
                  <span className="absolute bottom-3 left-3 bg-red-650 text-white text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full shadow-sm">
                    {product.category}
                  </span>
                )}
              </div>

              {/* Descriptions & quick details */}
              <div className="p-4 flex flex-col flex-1" id={`wishlist-desc-${product._id}`}>
                <h4 className="text-sm font-bold text-gray-800 line-clamp-1 mb-1">{product.name}</h4>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-3 h-8">{product.description}</p>

                <div className="mt-auto pt-2 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Special Price</span>
                    <span className="text-lg font-black text-gray-900 font-display">₹{product.price?.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Add to Cart checkout shortcut */}
                  <button
                    onClick={(e) => handleAddToCart(product, e)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-lg text-xs leading-none flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                    id={`wishlist-buy-btn-${product._id}`}
                  >
                    <FaShoppingCart className="w-3.5 h-3.5" />
                    <span>Buy</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
