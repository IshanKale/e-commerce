/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useDispatch } from 'react-redux';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';
import { updateQuantity, removeFromCart } from '../redux/slices/cartSlice.js';
import toast from 'react-hot-toast';

/**
 * CartItem
 * Displays a single row in the shopping cart checklist.
 * Outlines images, names, prices and hosts quantity buttons and Trash triggers.
 */
export default function CartItem({ item }) {
  const dispatch = useDispatch();

  /**
   * Increase Item count by 1 in cart
   * Validates available item inventory before dispatching changes.
   */
  const handleIncrease = () => {
    const maxStock = item.stock !== undefined ? item.stock : 10;
    if (item.quantity >= maxStock) {
      toast.error(`Exceeded available seller inventory Limit of ${maxStock}`);
      return;
    }
    dispatch(updateQuantity({ productId: item._id, quantity: item.quantity + 1 }));
  };

  /**
   * Decrease selection counter by 1 in cart
   */
  const handleDecrease = () => {
    if (item.quantity > 1) {
      dispatch(updateQuantity({ productId: item._id, quantity: item.quantity - 1 }));
    } else {
      // Remove item entirely if count decreases below 1
      handleRemove();
    }
  };

  /**
   * Evict current item from active store selection
   */
  const handleRemove = () => {
    dispatch(removeFromCart(item._id));
    toast.success(`${item.name} removed from cart`);
  };

  return (
    <div 
      className="flex flex-col sm:flex-row items-center justify-between p-4 bg-white rounded-xl border border-gray-150 gap-4 shadow-xs"
      id={`cart-item-row-${item._id}`}
    >
      
      {/* Product Image and Label display */}
      <div className="flex items-center gap-4 w-full sm:w-auto" id={`cart-item-info-${item._id}`}>
        <img 
          src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'} 
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-16 h-16 object-cover rounded-lg border border-gray-100 flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{item.name}</h4>
          <p className="text-xs text-gray-400 capitalize mb-1">{item.category}</p>
          <span className="text-sm font-bold text-gray-900 font-display">₹{item.price?.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Editing Counter logic & Sum prices */}
      <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:gap-8" id={`cart-item-operations-${item._id}`}>
        
        {/* Step buttons */}
        <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 overflow-hidden">
          <button
            onClick={handleDecrease}
            className="p-2 hover:bg-gray-150 text-gray-500 transition-colors cursor-pointer"
            id={`cart-item-decrease-${item._id}`}
            title="Decrease quantity"
          >
            <FaMinus className="w-3 h-3" />
          </button>
          <span className="px-3.5 text-sm font-semibold text-gray-700 min-w-[28px] text-center" id={`cart-item-count-${item._id}`}>
            {item.quantity}
          </span>
          <button
            onClick={handleIncrease}
            className="p-2 hover:bg-gray-150 text-gray-500 transition-colors cursor-pointer"
            id={`cart-item-increase-${item._id}`}
            title="Increase quantity"
          >
            <FaPlus className="w-3 h-3" />
          </button>
        </div>

        {/* Row totals estimation */}
        <div className="text-right min-w-[80px]">
          <span className="text-xs text-gray-400 block">Subtotal</span>
          <span className="text-sm font-bold text-gray-800 font-display">
            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
          </span>
        </div>

        {/* Eviction trashcan button */}
        <button
          onClick={handleRemove}
          className="p-2.5 rounded-lg text-gray-450 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer border border-transparent hover:border-red-100"
          id={`cart-item-remove-trigger-${item._id}`}
          title="Remove entry"
        >
          <FaTrash className="w-3.5 h-3.5" />
        </button>

      </div>

    </div>
  );
}
