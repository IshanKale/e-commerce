/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserShield, FaBoxes, FaClipboardList, FaRupeeSign, FaArrowRight, FaTags } from 'react-icons/fa';
import API from '../../api/axios.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';

/**
 * AdminDashboard
 * Serves as administrative hub. Performs quick math summary of sales ledgers
 * and redirects admins to manage products list or order statuses.
 */
export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    processingCount: 0,
    deliveredCount: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Fetch All Global Purchase logs to compute math summaries
   */
  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        setLoading(true);
        const response = await API.get('/orders');
        const ordersList = response.data;

        // Compute pricing aggregates
        const totalRev = ordersList.reduce((sum, ord) => sum + (ord.total || 0), 0);
        const processing = ordersList.filter(o => o.status === 'Processing').length;
        const delivered = ordersList.filter(o => o.status === 'Delivered').length;

        setStats({
          totalOrders: ordersList.length,
          totalRevenue: totalRev,
          processingCount: processing,
          deliveredCount: delivered
        });
      } catch (error) {
        console.error('Error fetching administrator dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Consulting corporate database ledgers..." />;
  }

  return (
    <div className="space-y-6 pb-20 text-left" id="admin-dashboard-container animate-fade-in">
      
      {/* Page Header */}
      <div className="border-b border-gray-150 pb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4" id="admin-dash-header">
        <div className="space-y-1">
          <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-250 font-bold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
            Administrative Access
          </span>
          <h1 className="text-2xl font-black text-gray-800 font-display flex items-center gap-1.5">
            <FaUserShield className="text-amber-500 w-5 h-5" />
            <span>HQ Operations Control</span>
          </h1>
          <p className="text-xs text-gray-400">Review total orders count, estimate store wide revenues, and optimize inventories.</p>
        </div>
      </div>

      {/* Numerical Stats overview block (No visual charts as requested) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" id="admin-numerical-stats">
        
        {/* Stat Box Name: Revenue */}
        <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-emerald-50 rounded-xl text-emerald-600">
            <FaRupeeSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-semibold block uppercase">Total Revenue</span>
            <span className="text-xl md:text-2xl font-black text-gray-850 font-display" id="admin-sum-revenue">
              ₹{stats.totalRevenue?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Stat Box Name: Total Orders count */}
        <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-blue-50 rounded-xl text-blue-600">
            <FaClipboardList className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-semibold block uppercase">Total Orders</span>
            <span className="text-xl md:text-2xl font-black text-gray-850 font-display" id="admin-sum-orders">
              {stats.totalOrders} Purchases
            </span>
          </div>
        </div>

        {/* Stat Box Name: Pending orders queue */}
        <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-amber-50 rounded-xl text-amber-600">
            <FaClipboardList className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-semibold block uppercase">Processing Queue</span>
            <span className="text-xl md:text-2xl font-black text-gray-850 font-display">
              {stats.processingCount} Pending
            </span>
          </div>
        </div>

        {/* Stat Box Name: Delivered catalog */}
        <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-emerald-50/70 rounded-xl text-emerald-700">
            <FaClipboardList className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-400 font-semibold block uppercase">Succesful Deliveries</span>
            <span className="text-xl md:text-2xl font-black text-gray-850 font-display">
              {stats.deliveredCount} Shipped
            </span>
          </div>
        </div>

      </div>

      {/* Management shortcuts list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2" id="admin-shortcut-portals">
        
        {/* Card A: Manage Catalog link */}
        <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2 text-left">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
              <FaBoxes className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm tracking-wide uppercase text-gray-800">Products Inventory catalog</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Add new catalog listings, update pricing, restock items, or delete existing inventories directly.
            </p>
          </div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            <span>Run Inventory Manager</span>
            <FaArrowRight className="w-3" />
          </Link>
        </div>

        {/* Card B: Manage deliveries queues */}
        <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2 text-left">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
              <FaClipboardList className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm tracking-wide uppercase text-gray-800">Customer Orders Queue</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Inspect order addresses, verify customer checkouts, print invoices, and update status logs dynamically.
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700"
          >
            <span>Launch Order Queue</span>
            <FaArrowRight className="w-3" />
          </Link>
        </div>

      </div>

    </div>
  );
}
