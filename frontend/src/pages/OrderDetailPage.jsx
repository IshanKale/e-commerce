/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaReceipt, FaArrowLeft, FaTruck, FaMapMarkerAlt, FaCreditCard, FaLock } from 'react-icons/fa';
import API from '../api/axios.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

/**
 * OrderDetailPage
 * Serves as an interactive user receipt or invoice documentation.
 * Showcases full delivery lists, transaction references, address nodes, and pricing details.
 */
export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Fetch Particular Order Detail logs from express database
   */
  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        setLoading(true);
        const response = await API.get(`/orders/${id}`);
        setOrder(response.data);
      } catch (error) {
        console.error('Error fetching order metadata receipt:', error);
        toast.error('Could not locate order ID receipt logs.');
        navigate('/orders');
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [id, navigate]);

  /**
   * Extract conditional status styling badges
   */
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'Cancelled':
        return 'bg-red-50 text-red-650 border-red-250';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-755 border-indigo-250';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-250';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Reconciling customer transactional ledger..." />;
  }

  if (!order) {
    return (
      <div className="text-center py-24">
        <h3 className="text-xl font-bold">This receipt was not found.</h3>
        <Link to="/orders" className="text-blue-600 hover:underline mt-2 inline-block">Return to My Purchases</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 text-left" id="order-receipt-page">
      
      {/* Back to Orders history button */}
      <div>
        <button
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors cursor-pointer"
          id="receipt-back-button"
        >
          <FaArrowLeft className="w-3 h-3" />
          <span>My Orders</span>
        </button>
      </div>

      {/* Invoice summary blocks */}
      <div className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-sm space-y-6 block p-6 md:p-8" id="invoice-details-sheet">
        
        {/* Row 1: ID, Date, Status badge controls */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-gray-100 pb-5 gap-4" id="invoice-top-controls">
          <div className="space-y-1">
            <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-150 font-bold tracking-wider px-2.5 py-0.5 rounded-full uppercase" id="invoice-sub-topic">
              Verified Receipt
            </span>
            <h2 className="text-xl font-extrabold text-gray-800 tracking-tight" id="invoice-bill-referencenodes">
              Order No: <span className="text-blue-600 font-display font-black">{order._id}</span>
            </h2>
            <p className="text-xs text-gray-450">
              Purchased on: {new Date(order.createdAt).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">Shipment Status:</span>
            <span className={`text-xs font-black tracking-wider uppercase px-3.5 py-1.5 rounded-full border ${getStatusBadge(order.status)}`} id="invoice-shipping-badge">
              {order.status}
            </span>
          </div>
        </div>

        {/* Row 2: Double Column Split block (Product list / Shipping address metadata) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="invoice-main-split">
          
          {/* Column A: Product list items details (Col-span 2) */}
          <div className="lg:col-span-2 space-y-4" id="invoice-items-left-list">
            <h3 className="font-bold text-sm text-gray-850 uppercase tracking-wider flex items-center gap-2">
              <FaReceipt className="text-gray-450 w-4 h-4" />
              <span>Purchased Items list</span>
            </h3>

            {/* List map */}
            <div className="border border-gray-150 rounded-xl divide-y divide-gray-100 overflow-hidden" id="invoice-products-enumerator">
              {order.items.map((it) => (
                <div key={it._id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-gray-50/45 gap-4">
                  <div className="flex items-center gap-3.5">
                    <img 
                      src={it.image} 
                      alt={it.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-cover border border-gray-100 rounded-lg flex-shrink-0 cursor-pointer" 
                      onClick={() => navigate(`/products/${it._id}`)}
                    />
                    <div>
                      <h4 
                        className="text-sm font-semibold text-gray-850 hover:text-blue-600 line-clamp-1 cursor-pointer"
                        onClick={() => navigate(`/products/${it._id}`)}
                      >
                        {it.name}
                      </h4>
                      <span className="text-xs text-gray-450 block mt-0.5">Quantity: <b>{it.quantity}</b> units x ₹{it.price}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <span className="text-sm font-bold text-gray-800 font-display">
                      ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                    </span>
                    {order.status === 'Delivered' && (
                      <button
                        onClick={() => navigate(`/products/${it._id}`)}
                        className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Rate Product
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column B: Checkout Address details & Bill breakdown (Col-span 1) */}
          <div className="lg:col-span-1 space-y-6" id="invoice-details-right-sidebar">
            
            {/* Delivery address */}
            <div className="space-y-3 bg-gray-50/60 p-4 border border-gray-200/80 rounded-xl" id="invoice-address-card">
              <h4 className="text-xs font-bold font-sans text-gray-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-gray-200 pb-1.5">
                <FaMapMarkerAlt className="text-blue-500" />
                <span>Delivery Address</span>
              </h4>
              <div className="text-xs space-y-1.5 text-gray-500 leading-relaxed">
                <p className="font-bold text-gray-800">{order.shippingAddress?.name}</p>
                <p>📞 Phone: {order.shippingAddress?.phone}</p>
                <p>🏠 Street: {order.shippingAddress?.address}</p>
                <p>📍 Location: {order.shippingAddress?.city} - {order.shippingAddress?.pincode}</p>
              </div>
            </div>

            {/* Subtotal bill details */}
            <div className="space-y-4 bg-gray-50/60 p-4 border border-gray-200/80 rounded-xl" id="invoice-bill-card">
              <h4 className="text-xs font-bold font-sans text-gray-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-gray-200 pb-1.5">
                <FaCreditCard className="text-blue-500" />
                <span>Bill Details Summary</span>
              </h4>
              <div className="space-y-2.5 text-xs text-gray-500" id="invoice-accounting-breakdown">
                <div className="flex justify-between">
                  <span>Cart Subtotal</span>
                  <span className="font-bold text-gray-700 font-display">₹{order.subtotal?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between animate-fade-in">
                  <span>Shipping & Delivery charges</span>
                  <span className="font-bold text-gray-750 font-display">
                    {order.shippingFee === 0 ? <span className="text-emerald-600 font-bold uppercase text-[10px]">FREE</span> : `₹${order.shippingFee}`}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2.5 flex justify-between text-sm font-bold text-gray-800">
                  <span>Bill Total Paid</span>
                  <span className="text-base text-blue-600 font-display font-extrabold">₹{order.total?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Invoice footer lines */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-150 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400 font-sans gap-3" id="invoice-sheet-signatures">
          <div className="flex items-center gap-2">
            <FaLock className="w-3 h-3 text-blue-500" />
            <span>Securely authorized via Razorpay Gateway. Reference Code: <code className="bg-gray-200 px-1 rounded font-mono text-[10px] text-gray-600">{order.paymentId}</code></span>
          </div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">🎉 SHOPNOW INCORPORATED</span>
        </div>

      </div>

    </div>
  );
}
