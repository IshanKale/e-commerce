/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate as useNav, Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaCreditCard, FaLock, FaTimes, FaReceipt, FaTruck } from 'react-icons/fa';
import API from '../api/axios.js';
import { clearCart } from '../redux/slices/cartSlice.js';
import toast from 'react-hot-toast';

/**
 * CheckoutPage
 * Handles shipping address input and handles mock Razorpay processing.
 * Renders a custom styled payment sheet modal that models the Razorpay UI precisely,
 * bypassing network frame blocks while enabling complete transaction testing.
 */
export default function CheckoutPage() {
  const { items, totalPrice, totalQuantity } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  
  const dispatch = useDispatch();
  const navigate = useNav();

  // Redirect to browse if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      toast.error('Your checkout basket is empty!');
      navigate('/products');
    }
  }, [items, navigate]);

  // Address entries setup
  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  const [savingOrder, setSavingOrder] = useState(false);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [razorpayOrderId, setRazorpayOrderId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Online');

  // Shipping Fees calculation
  const shippingFee = totalQuantity > 0 && totalPrice >= 499 ? 0 : 50;
  const finalTotal = totalPrice + shippingFee;

  /**
   * Capture Input Keystrokes
   */
  const handleInputChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  /**
   * Validate parameters and open interactive payment modal sheet
   */
  const handlePaymentInitiator = async (e) => {
    e.preventDefault();

    // Verify properties
    const { name, phone, address: street, city, pincode } = address;
    if (!name.trim() || !phone.trim() || !street.trim() || !city.trim() || !pincode.trim()) {
      toast.error('Please fill in complete delivery details');
      return;
    }

    if (phone.length < 10) {
      toast.error('Please supply a valid 10-digit smartphone number');
      return;
    }

    if (pincode.length < 6) {
      toast.error('Please enter a valid 6-digit PIN index code');
      return;
    }

    if (paymentMethod === 'COD') {
      try {
        setSavingOrder(true);
        const orderPayload = {
          items: items.map(i => ({
            _id: i._id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image
          })),
          shippingAddress: address,
          subtotal: totalPrice,
          shippingFee,
          total: finalTotal,
          paymentId: `COD_${Math.floor(Math.random() * 100000000)}`
        };

        const finalOrderResponse = await API.post('/orders', orderPayload);
        dispatch(clearCart());
        toast.success('🎉 Order placed successfully with Cash on Delivery!');
        navigate(`/orders/${finalOrderResponse.data._id}`);
      } catch (err) {
        console.error('Checkout failed:', err);
        toast.error('Failed to place Cash on Delivery order.');
      } finally {
        setSavingOrder(false);
      }
      return;
    }

    try {
      setSavingOrder(true);
      
      // Step 1: Create Razorpay Order in Backend
      const response = await API.post('/payment/create-order', {
        amount: finalTotal * 100 // Convert to Paise for Razorpay
      });

      setRazorpayOrderId(response.data.id);
      setShowPaymentSheet(true); // Fire simulated modal popup
    } catch (error) {
      console.error('Error generating payment ledger:', error);
      toast.error('Could not create transactional ledger. Please try again.');
    } finally {
      setSavingOrder(false);
    }
  };

  /**
   * Simulate authorize verification step then submit order to database
   */
  const handleSimulatedPaymentSuccess = async () => {
    try {
      setSavingOrder(true);
      setShowPaymentSheet(false);
      
      const paymentMockId = `pay_rzp_${Math.floor(Math.random() * 1000000000)}`;

      // Step 2: Verify simulated payment in backend
      const verifyResponse = await API.post('/payment/verify', {
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: paymentMockId
      });

      if (verifyResponse.data.success) {
        // Step 3: Place final order to backend
        const orderPayload = {
          items: items.map(i => ({
            _id: i._id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image
          })),
          shippingAddress: address,
          subtotal: totalPrice,
          shippingFee,
          total: finalTotal,
          paymentId: paymentMockId
        };

        const finalOrderResponse = await API.post('/orders', orderPayload);
        
        // Clear Redux Active Cart
        dispatch(clearCart());
        
        toast.success('🎉 Order placed successfully! Thank you for buying.');
        navigate(`/orders/${finalOrderResponse.data._id}`);
      }
    } catch (err) {
      console.error('Checkout failed:', err);
      toast.error('Transactional verification failed. Order was not placed.');
    } finally {
      setSavingOrder(false);
    }
  };

  /**
   * Handle Simulated transaction abort
   */
  const handlePaymentCancellation = () => {
    setShowPaymentSheet(false);
    toast.error('Payment cancelled by client.');
  };

  return (
    <div className="space-y-6 pb-20 text-left" id="checkout-page-container">
      
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-3" id="checkout-header">
        <h1 className="text-2xl font-bold text-gray-800 font-display flex items-center gap-1.5">
          <FaMapMarkerAlt className="text-blue-600 w-5 h-5" />
          <span>Checkout Details</span>
        </h1>
        <p className="text-xs text-gray-400">Provide shipping address indices to guide your products transit safely.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="checkout-body-grid">
        
        {/* Left column: Shipping Address Form (Col-span 2) */}
        <form onSubmit={handlePaymentInitiator} className="lg:col-span-2 bg-white rounded-2xl border border-gray-150 p-6 md:p-8 space-y-6 shadow-sm" id="checkout-address-form">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <FaTruck className="text-blue-500 w-4 h-4" />
            <h3 className="font-bold text-sm uppercase tracking-wider text-gray-800">Delivery Address</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="address-form-fields-grid">
            
            {/* Input Name */}
            <div className="space-y-1 md:col-span-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Receiver Name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="Jane Smith"
                value={address.name}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-850"
              />
            </div>

            {/* Input Phone */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Smart Phone Number</label>
              <input
                type="tel"
                name="phone"
                required
                maxLength="10"
                placeholder="9876543210"
                value={address.phone}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-850"
              />
            </div>

            {/* Input Pincode */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Postal Index Pincode</label>
              <input
                type="text"
                name="pincode"
                required
                maxLength="6"
                placeholder="560001"
                value={address.pincode}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-850"
              />
            </div>

            {/* Input Address street details */}
            <div className="space-y-1 md:col-span-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Street Address Description (Door No, Appt, Area)</label>
              <input
                type="text"
                name="address"
                required
                placeholder="Flat 405, Block C, Orchid Meadows, Tech Road"
                value={address.address}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-850"
              />
            </div>

            {/* Input City */}
            <div className="space-y-1 md:col-span-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">City / Town Hub</label>
              <input
                type="text"
                name="city"
                required
                placeholder="Bengaluru, Karnataka"
                value={address.city}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-850"
              />
            </div>

            {/* Payment Method Selector */}
            <div className="md:col-span-2 space-y-3 pt-3 border-t border-gray-100">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Payment Method</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'Online' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'}`}>
                  <input type="radio" name="payment" value="Online" checked={paymentMethod === 'Online'} onChange={() => setPaymentMethod('Online')} className="w-4 h-4 text-blue-600 focus:ring-blue-500" />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-800">Online Payment</span>
                    <span className="text-[10px] text-gray-500">Secure gateway via simulated Razorpay</span>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200 bg-white hover:border-emerald-300'}`}>
                  <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="w-4 h-4 text-emerald-600 focus:ring-emerald-500" />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-800">Cash on Delivery</span>
                    <span className="text-[10px] text-gray-500">Pay with cash when package arrives</span>
                  </div>
                </label>
              </div>
            </div>

          </div>

          <button
            type="submit"
            disabled={savingOrder}
            className={`w-full text-white font-bold py-3.5 rounded-lg text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98 mt-4 ${paymentMethod === 'COD' ? 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400' : 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400'}`}
            id="checkout-trigger-btn"
          >
            <FaCreditCard className="w-4 h-4" />
            <span>{savingOrder ? 'Processing...' : (paymentMethod === 'COD' ? 'Place Order via COD' : 'Proceed to Secure Gateway')}</span>
          </button>
        </form>

        {/* Right column: Order totals outline (Col-span 1) */}
        <div className="lg:col-span-1" id="checkout-receipt-sidebar">
          <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-6">
            
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <FaReceipt className="text-gray-600 w-4 h-4" />
              <h3 className="font-bold text-sm uppercase tracking-wider text-gray-780">Products Selected</h3>
            </div>

            {/* List entries */}
            <div className="divide-y divide-gray-100 max-h-[220px] overflow-y-auto pr-2 space-y-2.5" id="checkout-products-list">
              {items.map(rec => (
                <div key={rec._id} className="flex justify-between items-center gap-3 pt-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={rec.image} 
                      alt={rec.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-md object-cover border border-gray-100" 
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 line-clamp-1">{rec.name}</p>
                      <span className="text-[10px] text-gray-450">Units: {rec.quantity} x ₹{rec.price}</span>
                    </div>
                  </div>
                  <span className="font-bold text-gray-800 font-display">₹{(rec.price * rec.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Aggregate Math */}
            <div className="border-t border-gray-100 pt-4 space-y-2.5 text-xs text-gray-500" id="checkout-pricing-breakdown">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-bold text-gray-700 font-display">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Shipping Fees</span>
                <span className="font-bold text-gray-700 font-display">
                  {shippingFee === 0 ? <span className="text-emerald-600 font-semibold uppercase">FREE</span> : `₹${shippingFee}`}
                </span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-sm font-bold text-gray-800">
                <span>Order Total</span>
                <span className="text-lg font-extrabold text-blue-600 font-display">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg flex items-center justify-center gap-2 border border-gray-150/80 text-[10px] text-gray-400">
              <FaLock className="w-3 text-blue-500" />
              <span>SSL Secure Encrypted purchase validation.</span>
            </div>

          </div>
        </div>

      </div>

      {/* ----------------------------------------------------
          CUSTOM SIMULATED INTERACTIVE RAZORPAY DIALOG MODAL
          ---------------------------------------------------- */}
      {showPaymentSheet && (
        <div className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in" id="razorpay-simulation-popup">
          <div className="bg-slate-900 border border-slate-750 text-white rounded-xl overflow-hidden max-w-sm w-full shadow-2xl space-y-6" id="razorpay-sheet-card">
            
            {/* Blue branding header banner block */}
            <div className="bg-blue-600 p-5 flex items-center justify-between relative">
              <div className="space-y-1 text-left">
                <span className="text-[10px] uppercase font-bold tracking-widest text-blue-100">Simulating Secured Gateway</span>
                <h3 className="font-bold text-lg font-display text-white">Razorpay Checkout</h3>
              </div>
              <button
                onClick={handlePaymentCancellation}
                className="p-1 rounded-md text-white hover:bg-white/10 transition-colors cursor-pointer"
                id="razorpay-cancel-icon"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>

            {/* Ledger items metadata review */}
            <div className="px-5 text-left space-y-4">
              <div className="bg-slate-800 p-4 rounded-lg flex justify-between items-center border border-slate-700">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Transaction Reference ID</span>
                  <span className="text-xs font-mono font-medium text-slate-100">{razorpayOrderId}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Amount Due</span>
                  <span className="text-base font-extrabold text-blue-400 font-display">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* simulated options */}
              <div className="space-y-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">Choose payment method:</span>
                
                <button
                  onClick={handleSimulatedPaymentSuccess}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 py-3 px-4 rounded-lg border border-slate-700 hover:border-blue-500 text-xs font-medium flex items-center justify-between transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-blue-500 font-bold">💳</span>
                    <span>Visa / MasterCard Credit Card</span>
                  </span>
                  <span className="text-xs text-blue-400 group-hover:translate-x-1 transition-transform">→</span>
                </button>

                <button
                  onClick={handleSimulatedPaymentSuccess}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 py-3 px-4 rounded-lg border border-slate-700 hover:border-blue-500 text-xs font-medium flex items-center justify-between transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">📱</span>
                    <span>Google Pay / UPI Instant Transfer</span>
                  </span>
                  <span className="text-xs text-blue-400 group-hover:translate-x-1 transition-transform">→</span>
                </button>
              </div>

              {/* Warning alert message */}
              <div className="p-3 bg-blue-950/40 text-blue-300 rounded-lg border border-blue-900/40 text-[10px] leading-relaxed">
                🤖 This is a safe frontend simulation for the AI Studio web-preview environment. No actual money will be charged. Clicking either option above triggers successful order processing.
              </div>
            </div>

            {/* Footer triggers */}
            <div className="bg-slate-950 p-4 border-t border-slate-800/60 flex items-center justify-between gap-3 text-xs text-slate-400 font-medium">
              <span>Powering ShopNow Demo</span>
              <button
                onClick={handleSimulatedPaymentSuccess}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-md cursor-pointer transition-colors shadow-sm"
              >
                Simulate Success
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
