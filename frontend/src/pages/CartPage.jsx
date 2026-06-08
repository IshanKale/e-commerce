/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { FaTrash, FaShoppingCart, FaArrowRight, FaReceipt, FaTruck } from 'react-icons/fa';
import CartItem from '../components/CartItem.jsx';

/**
 * CartPage
 * Lists select items currently stored inside our cartState.
 * Hosts order calculations (Subtotals, taxes, shipping) and anchors progress blocks.
 */
export default function CartPage() {
  const { items, totalPrice, totalQuantity } = useSelector((state) => state.cart);
  const navigate = useNavigate();

  // Shipping fees rule (charges ₹50 shipping unless order exceeds ₹499 free delivery threshold)
  const shippingFee = totalQuantity > 0 && totalPrice >= 499 ? 0 : (totalQuantity > 0 ? 50 : 0);
  const finalTotal = totalPrice + shippingFee;

  return (
    <div className="space-y-6 pb-20 text-left" id="cart-page-container">
      
      {/* Title Header */}
      <div className="border-b border-gray-100 pb-3" id="cart-header">
        <h1 className="text-2xl font-bold text-gray-800 font-display flex items-center gap-1.5">
          <FaShoppingCart className="text-blue-600 w-5 h-5" />
          <span>My Shopping Cart</span>
        </h1>
        <p className="text-xs text-gray-400">Review, adjust, or check out products in your selection bucket.</p>
      </div>

      {/* Cart Items list conditional split rendering */}
      {items.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-xs" id="cart-empty-basket">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 font-display text-2xl font-bold">
            🛒
          </div>
          <h2 className="text-lg font-bold text-gray-700">Your Shopping Cart is Empty</h2>
          <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
            Before proceeding to checkout, you must add some everyday items to your shopping cart.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-block bg-blue-600 text-white font-semibold text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
            id="cart-goto-products-btn"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="cart-filled-layout">
          
          {/* Left panel: Row lists of products chosen (Col-span 2) */}
          <div className="lg:col-span-2 space-y-4" id="cart-items-collection">
            <div className="flex justify-between items-center text-xs text-gray-400 px-1">
              <span>Selected {items.length} unique items ({totalQuantity} total packages)</span>
            </div>
            
            <div className="space-y-3" id="cart-items-scroller">
              {items.map((cartRecord) => (
                <CartItem key={cartRecord._id} item={cartRecord} />
              ))}
            </div>
          </div>

          {/* Right panel: Summary Calculations container (Col-span 1) */}
          <div className="lg:col-span-1" id="cart-summary-sidebar">
            <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-6 sticky top-20">
              
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3" id="summary-header">
                <FaReceipt className="text-blue-500 w-4 h-4" />
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-750">Order Summary</h3>
              </div>

              {/* Subtotal line-items lists */}
              <div className="space-y-3.5 text-sm" id="summary-pricing-breakdown">
                
                <div className="flex justify-between items-center text-gray-500">
                  <span>Bag Subtotal</span>
                  <span className="font-bold text-gray-800 font-display">₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between items-center text-gray-500">
                  <span className="flex items-center gap-1">
                    <span>Shipping Charges</span>
                    <span className="text-[10px] text-gray-400" title="Free Delivery over ₹499">(?)</span>
                  </span>
                  <span className="font-bold font-display text-gray-800">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600 uppercase text-xs">FREE</span>
                    ) : (
                      `₹${shippingFee}`
                    )}
                  </span>
                </div>

                {/* Delivery Threshold banner alerts */}
                {shippingFee > 0 && (
                  <div className="bg-blue-50/60 text-blue-700 p-3 rounded-lg border border-blue-100 text-xs flex gap-2" id="cart-shipping-notice">
                    <FaTruck className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>Add <b>₹{(499 - totalPrice).toLocaleString('en-IN')}</b> more to unlock <b>FREE SHIPPING</b>!</span>
                  </div>
                )}

                {/* Main totals separators */}
                <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-base">
                  <span className="font-bold text-gray-700">Estimated Total</span>
                  <span className="text-xl font-black text-blue-600 font-display">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Redirection Checkout button */}
              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-lg text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                id="cart-proceed-checkout"
              >
                <span>Proceed to Checkout</span>
                <FaArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Secure guarantee signatures */}
              <div className="text-[10px] text-center text-gray-400 uppercase tracking-widest font-semibold" id="cart-security-badge">
                🔐 Encryption Secured Transaction
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
