/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FaUserPlus, FaUser, FaEnvelope, FaLock, FaUserCheck, FaArrowRight } from 'react-icons/fa';
import API from '../api/axios.js';
import { setCredentials } from '../redux/slices/authSlice.js';
import toast from 'react-hot-toast';

/**
 * RegisterPage
 * Hosts membership signup fields. Governs entries like full name, email,
 * password, and confirm password, processing signups and updating user state automatically on success.
 */
export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  /**
   * Monitor edits in input fields
   */
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Submit registration details
   * Conducts basic checks, then contacts registration API route before performing automatic login.
   */
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword } = formData;

    // Checks
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      toast.error('All registration details must be filled');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    try {
      setSubmitting(true);
      const response = await API.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password
      });

      const { token, role } = response.data;

      // Autologin dispatch setup
      dispatch(setCredentials({
        user: { name: name.trim(), email: email.trim(), role },
        token
      }));

      toast.success('Registration successful! Welcome to ShopNow.');
      navigate('/');
    } catch (error) {
      console.error('Registration failed:', error);
      const errMsg = error.response?.data?.message || 'Something went wrong during registration.';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6" id="register-page-container">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-150 p-8 shadow-md space-y-6" id="register-card-wrapper">
        
        {/* Header decoration and meta branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shadow-xs">
            <FaUserPlus className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 font-display">Create Account</h2>
          <p className="text-xs text-gray-400">Join ShopNow and experience stress-free digital shopping.</p>
        </div>

        {/* Input parameters submission */}
        <form onSubmit={handleFormSubmit} className="space-y-4" id="register-form-body">
          
          {/* Full name input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <FaUser className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                name="name"
                required
                placeholder="Jane Smith"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
                id="register-name-input"
              />
            </div>
          </div>

          {/* Email address input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <FaEnvelope className="w-3.5 h-3.5" />
              </span>
              <input
                type="email"
                name="email"
                required
                placeholder="smith@example.com"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
                id="register-email-input"
              />
            </div>
          </div>

          {/* Password inputs */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Password (Min 6 chars)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <FaLock className="w-3.5 h-3.5" />
              </span>
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
                id="register-password-input"
              />
            </div>
          </div>

          {/* Password confirmation inputs */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Confirm Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <FaUserCheck className="w-3.5 h-3.5" />
              </span>
              <input
                type="password"
                name="confirmPassword"
                required
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
                id="register-confirmpassword-input"
              />
            </div>
          </div>

          {/* Submit registration API trigger */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            id="register-submit-button"
          >
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
            <FaArrowRight className="w-3.5 h-3.5" />
          </button>

        </form>

        {/* Path redirect link back and login helper links */}
        <div className="border-t border-gray-100 pt-4 text-center text-xs text-gray-500" id="register-footer-links">
          <span>Already registered? </span>
          <Link to="/login" className="text-blue-600 font-semibold hover:underline">
            Sign In here
          </Link>
        </div>

      </div>
    </div>
  );
}
