/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { FaClipboardList, FaSearchPlus, FaShippingFast, FaCheckCircle, FaTrash, FaTimesCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

/**
 * AdminOrders
 * Complete administrative component for customer orders queue management.
 * Houses filtering statuses, tabular lists, invoice inspection, and dropdown logs status triggers.
 */
export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Sync complete orders history listing from API
   */
  const refetchOrders = async () => {
    try {
      setLoading(true);
      const response = await API.get('/orders');
      setOrders(response.data);
    } catch (err) {
      console.error('Error fetching admin orders list:', err);
      toast.error('Could not load orders database index queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetchOrders();
  }, []);

  /**
   * Trigger order status PUT changes
   * Contacts `/orders/:id/status` with selected dropdown tag.
   */
  const handleStatusChangeSubmit = async (orderId, newStatus) => {
    try {
      setLoading(true);
      const response = await API.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order ${orderId} status shifted to: ${newStatus}`);
      refetchOrders(); // Refresh indexes
    } catch (err) {
      console.error('Failure updating status:', err);
      toast.error('The database rejected order status adjustment.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Helper to fetch badge colour mappings matching current status values
   */
  const getStatusBadgeColors = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Cancelled':
        return 'bg-red-50 text-red-650 border-red-200';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-750 border-indigo-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const statusOptions = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

  return (
    <div className="space-y-6 pb-20 text-left" id="admin-orders-page">
      
      {/* Page Header */}
      <div className="border-b border-gray-150 pb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4" id="admin-orders-h-portal">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-800 font-display flex items-center gap-1.5">
            <FaClipboardList className="text-amber-500 w-5 h-5 animate-pulse" />
            <span>Manage Customer Orders Queue</span>
          </h1>
          <p className="text-xs text-gray-400 font-sans">Inspect deliveries addresses, audit billing receipts, or adjust fulfillment statuses.</p>
        </div>
      </div>

      {/* Orders grid index summaries */}
      <div className="space-y-4" id="admin-orders-contents-col">
        <div className="flex justify-between items-center text-xs text-gray-400 px-1 font-sans">
          <span>Displaying customer global purchases queue</span>
          <span>Index: <b>{orders.length}</b> total transactions</span>
        </div>

        {loading ? (
          <LoadingSpinner message="Querying operations ledger details..." />
        ) : orders.length === 0 ? (
          <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center" id="empty-admin-orders">
            <span className="text-2xl block mb-2">📦</span>
            <h4 className="font-bold text-gray-700">Orders Queue is Empty</h4>
            <p className="text-xs text-gray-400">Fresh registrations or client checkout checkouts are currently absent.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-150 rounded-xl overflow-hidden shadow-xs overflow-x-auto" id="admin-orders-table-wrapper">
            <table className="w-full text-xs text-left text-gray-500 table-auto min-w-[700px]" id="orders-dashboard-table">
              
              {/* Header column indexes */}
              <thead className="bg-gray-50 border-b border-gray-150 text-gray-700 uppercase font-semibold text-[10px] tracking-widest">
                <tr>
                  <th scope="col" className="px-5 py-3">Order Code</th>
                  <th scope="col" className="px-5 py-3">Client details</th>
                  <th scope="col" className="px-5 py-3">Fulfillment Summary</th>
                  <th scope="col" className="px-5 py-3 text-right">Bill Total</th>
                  <th scope="col" className="px-5 py-3 text-center">Status Badge</th>
                  <th scope="col" className="px-5 py-3 text-center">Fulfill Action</th>
                </tr>
              </thead>

              {/* Rows catalog inputs */}
              <tbody className="divide-y divide-gray-100 font-medium" id="manager-order-rows">
                {orders.map((or) => (
                  <tr key={or._id} className="hover:bg-gray-50/50 transition-colors">
                    
                    {/* Code Details */}
                    <td className="px-5 py-3.5 space-y-1">
                      <p className="font-bold text-blue-600 font-display">{or._id}</p>
                      <span className="text-[10px] text-gray-400 font-sans tracking-wide block">
                        {new Date(or.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </td>

                    {/* Client Name & Address details */}
                    <td className="px-5 py-3.5 text-left max-w-[180px] truncate" title={or.shippingAddress?.address}>
                      <p className="font-semibold text-gray-800">{or.shippingAddress?.name || 'Jane Smith'}</p>
                      <span className="text-[10px] text-gray-400 block mt-0.5">🔑 User: {or.userName || or.user}</span>
                      <span className="text-[10px] text-gray-400 block">📞 Tel: {or.shippingAddress?.phone}</span>
                    </td>

                    {/* Fulfill Product lists preview */}
                    <td className="px-5 py-3.5 text-left max-w-[220px]" title={or.items.map(it => `${it.name} (x${it.quantity})`).join(', ')}>
                      <p className="font-semibold text-gray-750 line-clamp-1">
                        {or.items.map(i => i.name).join(', ')}
                      </p>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Quantity: <b>{or.itemsCount}</b> total items</span>
                    </td>

                    {/* Total billing values */}
                    <td className="px-5 py-3.5 text-right font-black text-gray-800 font-display">
                      ₹{or.total?.toLocaleString('en-IN')}
                    </td>

                    {/* Fulfill current status indicator and details shortcut */}
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-block text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full border ${getStatusBadgeColors(or.status)}`}>
                        {or.status}
                      </span>
                    </td>

                    {/* Dropdown status update controller toolbar */}
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        
                        {/* Selector select code option */}
                        <select
                          value={or.status}
                          onChange={(e) => handleStatusChangeSubmit(or._id, e.target.value)}
                          className="bg-gray-50 border border-gray-250 hover:border-gray-350 text-gray-800 text-[10px] font-semibold py-1 px-2 rounded-lg focus:outline-none transition-colors"
                        >
                          {statusOptions.map(stat => (
                            <option key={stat} value={stat}>{stat}</option>
                          ))}
                        </select>

                        {/* View receipt document button */}
                        <button
                          onClick={() => navigate(`/orders/${or._id}`)}
                          className="p-1.5 rounded-lg bg-gray-50 hover:bg-blue-100 hover:text-blue-600 text-gray-400 border border-gray-200 transition-colors cursor-pointer"
                          title="Inspect Invoice details"
                        >
                          <FaSearchPlus className="w-3" />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

    </div>
  );
}
