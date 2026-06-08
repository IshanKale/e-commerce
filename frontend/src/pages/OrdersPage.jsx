/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaBoxOpen, FaClock, FaCheckCircle, FaSearchPlus, FaHistory } from 'react-icons/fa';
import API from '../api/axios.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

/**
 * OrdersPage
 * Displays past purchases and transactions logged by the customer on ShopNow.
 * Presents status badges and links each order record directly to full detail files.
 */
export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Fetch Past User Orders
   * Executes API query to `/orders/my` to filter current customer order lists.
   */
  useEffect(() => {
    const fetchUserOrders = async () => {
      try {
        setLoading(true);
        const response = await API.get('/orders/my');
        setOrders(response.data);
      } catch (error) {
        console.error('Error fetching past user orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserOrders();
  }, []);

  /**
   * Helper to fetch badge CSS colors corresponding to the active status code values
   */
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-150';
      case 'Cancelled':
        return 'bg-red-50 text-red-650 border-red-150';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-700 border-indigo-150';
      default:
        // Processing or other fallback
        return 'bg-amber-50 text-amber-700 border-amber-150';
    }
  };

  /**
   * Direct tap action to display deep order details page
   */
  const handleOrderRedirect = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  return (
    <div className="space-y-6 pb-20 text-left" id="orders-page-container">
      
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-3" id="orders-header">
        <h1 className="text-2xl font-bold text-gray-800 font-display flex items-center gap-1.5">
          <FaHistory className="text-blue-600 w-5 h-5 animate-pulse" />
          <span>My Purchase History</span>
        </h1>
        <p className="text-xs text-gray-400 font-sans">Verify, follow up, and read receipts of your past placed orders.</p>
      </div>

      {loading ? (
        <LoadingSpinner message="Consulting purchase receipts ledger..." />
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-xs" id="orders-empty-history">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 font-display text-2xl font-bold">
            📦
          </div>
          <h2 className="text-lg font-bold text-gray-750 font-display">No Orders Found Yet</h2>
          <p className="text-sm text-gray-450 mt-1 max-w-sm mx-auto leading-relaxed">
            It looks like you haven't placed an order with ShopNow yet. We are ready to deliver everyday essentials to you today!
          </p>
          <button
            onClick={() => navigate('/products')}
            className="mt-6 bg-blue-600 text-white font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-blue-700 transition"
          >
            Start Your First Order
          </button>
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl mx-auto" id="orders-cards-scroller">
          {orders.map((record) => (
            <div
              key={record._id}
              onClick={() => handleOrderRedirect(record._id)}
              className="bg-white rounded-xl border border-gray-150 overflow-hidden shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              id={`order-block-${record._id}`}
            >
              
              {/* Left Details column */}
              <div className="space-y-2 flex-grow text-left">
                <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold text-gray-800">
                  <span className="text-blue-600 font-display">Order {record._id}</span>
                  <span className="text-gray-300 font-light">•</span>
                  <span className="text-xs text-gray-400 font-normal">
                    {new Date(record.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                {/* Products text preview list */}
                <p className="text-xs text-gray-500 line-clamp-1 max-w-lg">
                  {record.items.map((it) => `${it.name} (x${it.quantity})`).join(', ')}
                </p>

                {/* Brief count summary stats */}
                <div className="text-xs text-gray-400 flex items-center gap-3">
                  <span>Items: <b>{record.itemsCount}</b> total units</span>
                  <span>|</span>
                  <span>Payment Signature: <code className="bg-gray-100 px-1 rounded font-mono text-[10px]">{record.paymentId}</code></span>
                </div>
              </div>

              {/* Status and summary price controls */}
              <div className="flex items-center md:flex-col md:items-end justify-between w-full md:w-auto gap-4 md:gap-2 border-t md:border-t-0 border-gray-150 pt-3 md:pt-0" id="order-control-column">
                <div className="text-left md:text-right">
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-semibold">Order Bill</span>
                  <span className="text-base font-extrabold text-gray-800 font-display">
                    ₹{record.total?.toLocaleString('en-IN')}
                  </span>
                </div>
                
                {/* Visual Status badge indicators */}
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full border ${getStatusStyle(record.status)}`}>
                    {record.status}
                  </span>
                  <span className="text-blue-600 hover:text-blue-700 bg-blue-50/50 p-2 rounded-lg" title="Verify Detailed Receipt">
                    <FaSearchPlus className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
