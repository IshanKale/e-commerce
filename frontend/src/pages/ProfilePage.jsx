/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FaUser, FaEnvelope, FaLock, FaUserCog, FaKey, FaBoxOpen, FaClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import API from '../api/axios.js';
import { updateProfile } from '../redux/slices/authSlice.js';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  // Basic attributes form setups
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  // Passwords edit forms setup
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  // Orders setup
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await API.get('/orders/my');
        setOrders(response.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, []);

  const currentOrders = orders.filter(o => ['Processing', 'Shipped'].includes(o.status));
  const pastOrders = orders.filter(o => ['Delivered', 'Cancelled'].includes(o.status));

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleProfileUpdateSubmit = async (e) => {
    e.preventDefault();

    if (!profileName.trim() || !profileEmail.trim()) {
      toast.error('Name and email cannot be left empty');
      return;
    }

    try {
      setProfileSubmitting(true);
      const response = await API.put('/auth/profile', { 
        name: profileName.trim(),
        email: profileEmail.trim()
      });
      
      dispatch(updateProfile({ 
        name: profileName.trim(),
        email: profileEmail.trim()
      }));
      toast.success(response.data.message || 'Profile information updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      const errMsg = error.response?.data?.message || 'Failed to update profile.';
      toast.error(errMsg);
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handlePasswordRotationSubmit = async (e) => {
    e.preventDefault();
    const { oldPassword, newPassword, confirmPassword } = passwords;

    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error('All password details must be filled');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters in length');
      return;
    }

    try {
      setPasswordSubmitting(true);
      const response = await API.put('/auth/profile', { oldPassword, newPassword });
      
      toast.success(response.data.message || 'Password updated successfully!');
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Error changing user passwords:', error);
      const errMsg = error.response?.data?.message || 'Failed to rotate passwords.';
      toast.error(errMsg);
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const OrderCard = ({ order }) => {
    const getStatusIcon = (status) => {
      switch(status) {
        case 'Delivered': return <FaCheckCircle className="text-emerald-500" />;
        case 'Cancelled': return <FaTimesCircle className="text-red-500" />;
        case 'Shipped': return <FaBoxOpen className="text-blue-500" />;
        default: return <FaClock className="text-amber-500" />;
      }
    };

    return (
      <Link to={`/orders/${order._id}`} className="block">
        <div className="border border-gray-150 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all bg-white cursor-pointer group">
          <div className="flex justify-between items-start mb-3 border-b border-gray-50 pb-3">
            <div>
              <p className="text-xs text-gray-400 font-mono mb-1">{order._id}</p>
              <div className="flex items-center gap-1.5 text-sm font-bold text-gray-800">
                {getStatusIcon(order.status)}
                <span>{order.status}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-800 font-display">₹{order.total.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{order.itemsCount} {order.itemsCount === 1 ? 'item' : 'items'}</span>
            <span className="text-blue-600 font-medium group-hover:underline">View details →</span>
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="space-y-6 pb-20 text-left" id="profile-page-container">
      
      {/* Title Header */}
      <div className="border-b border-gray-100 pb-3" id="profile-header animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800 font-display flex items-center gap-1.5">
          <FaUser className="text-blue-600 w-5 h-5" />
          <span>My Account Settings</span>
        </h1>
        <p className="text-xs text-gray-400">Configure, monitor, and adjust display and security parameters of your ShopNow account.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="profile-forms-grid">
        
        {/* Profile Card Summary overview (Col span 1) */}
        <div className="md:col-span-1 space-y-4" id="profile-meta-card">
          <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm flex flex-col items-center text-center space-y-4">
            
            <div className="w-20 h-20 bg-blue-100 text-blue-600 text-3xl font-extrabold flex items-center justify-center rounded-full border border-blue-200">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1 w-full text-center">
              <h3 className="font-extrabold text-base text-gray-800 tracking-tight block max-w-full truncate">{user?.name}</h3>
              <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5 break-all">
                <FaEnvelope className="w-3 text-gray-300" />
                <span>{user?.email}</span>
              </p>
            </div>

            <div className="w-full border-t border-gray-100 pt-4 text-xs text-gray-400 space-y-2">
              <div className="flex justify-between font-medium">
                <span>Account Clearance:</span>
                <span className="font-bold text-blue-600 uppercase bg-blue-50/60 px-2 py-0.5 rounded border border-blue-150">{user?.role}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Account Status:</span>
                <span className="font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150">Active</span>
              </div>
            </div>

          </div>
        </div>

        {/* Change Display properties & secrets forms block (Col span 2) */}
        <div className="md:col-span-2 space-y-6" id="profile-form-inputs text-left">
          
          {/* Card A: Edit Profile Info */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 space-y-4 shadow-sm" id="profile-edit-name-card">
            
            <h4 className="text-sm font-bold uppercase tracking-wider text-gray-850 flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <FaUserCog className="text-blue-500 w-4 h-4" />
              <span>Edit Personal Information</span>
            </h4>

            <form onSubmit={handleProfileUpdateSubmit} className="space-y-4" id="form-profile-p-name">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Display Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-450">
                      <FaUser className="w-3 h-3" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Jane Smith"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-450">
                      <FaEnvelope className="w-3 h-3" />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="user@example.com"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={profileSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-450 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm active:scale-95"
                >
                  {profileSubmitting ? 'Saving settings...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Card B: Change password */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 space-y-4 shadow-sm" id="profile-change-pw-card">
            
            <h4 className="text-sm font-bold uppercase tracking-wider text-gray-850 flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <FaKey className="text-blue-500 w-3.5 h-3.5" />
              <span>Rotate Credentials Password</span>
            </h4>

            <form onSubmit={handlePasswordRotationSubmit} className="space-y-4" id="form-profile-p-pw">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 text-left md:col-span-2">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Old Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-450">
                      <FaLock className="w-3 h-3" />
                    </span>
                    <input
                      type="password"
                      name="oldPassword"
                      placeholder="••••••••"
                      value={passwords.oldPassword}
                      onChange={handlePasswordChange}
                      className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    placeholder="••••••••"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-gray-800"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-450 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm active:scale-95"
                >
                  {passwordSubmitting ? 'Rotating credentials...' : 'Rotate Password'}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>

      {/* Orders Section */}
      <div className="mt-8 pt-6 border-t border-gray-100" id="profile-orders-section">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 font-display flex items-center gap-2">
            <FaBoxOpen className="text-blue-600" />
            <span>Order History</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Track your recent purchases and view your order history.</p>
        </div>

        {loadingOrders ? (
          <div className="py-8 text-center text-sm text-gray-500">Loading your orders...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Current Orders */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 border-b border-gray-100 pb-2">
                Current Orders
              </h3>
              {currentOrders.length > 0 ? (
                <div className="space-y-3">
                  {currentOrders.map(order => (
                    <OrderCard key={order._id} order={order} />
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-150 border-dashed">
                  <p className="text-xs text-gray-500">No active orders right now.</p>
                  <Link to="/products" className="inline-block mt-3 text-xs font-bold text-blue-600 hover:underline">
                    Start shopping →
                  </Link>
                </div>
              )}
            </div>

            {/* Past Orders */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 border-b border-gray-100 pb-2">
                Past Orders
              </h3>
              {pastOrders.length > 0 ? (
                <div className="space-y-3">
                  {pastOrders.map(order => (
                    <OrderCard key={order._id} order={order} />
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-150 border-dashed">
                  <p className="text-xs text-gray-500">You don't have any past orders.</p>
                </div>
              )}
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
