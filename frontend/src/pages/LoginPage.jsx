/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaUserLock, FaEnvelope, FaLock, FaArrowRight, FaEye, FaEyeSlash } from 'react-icons/fa';
import API from '../api/axios.js';
import { setCredentials } from '../redux/slices/authSlice.js';
import toast from 'react-hot-toast';

/**
 * LoginPage
 * Provides email and password authorization fields. Handles input tracking, 
 * network submission dispatching, state updates, errors, and conditional navigation.
 */
export default function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Pick redirection path from routing context to guide user back successfully
  const redirectTarget = location.state?.from?.pathname || '/';

  /**
   * Handle changes within input forms
   */
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Submit Login Form
   * Validates values and makes POST call to `/auth/login` to establish active authorization.
   */
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = formData;

    // Fast local form validation
    if (!email.trim() || !password.trim()) {
      toast.error('Please fill in all details');
      return;
    }

    try {
      setSubmitting(true);
      const response = await API.post('/auth/login', { email: email.trim(), password });
      
      const { token, name, role } = response.data;
      
      // Update Redux Store (and implicitly localStorage)
      dispatch(setCredentials({ 
        user: { name, email: email.trim(), role }, 
        token 
      }));

      toast.success(`Welcome back, ${name}!`);
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      console.error('Login request failed:', error);
      const errMsg = error.response?.data?.message || 'Invalid email credentials or password.';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6" id="login-page-container">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-150 p-8 shadow-md space-y-6" id="login-card-wrapper">
        
        {/* Header Branding Details */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shadow-xs">
            <FaUserLock className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 font-display">Sign In</h2>
          <p className="text-xs text-gray-400">Unlock your account and explore amazing deals today!</p>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleFormSubmit} className="space-y-4" id="login-form-body">
          
          {/* Email input block */}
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
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
                id="login-email-input"
              />
            </div>
          </div>

          {/* Password input block */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Password</label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <FaLock className="w-3.5 h-3.5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-10 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-800"
                id="login-password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                id="login-password-toggle"
              >
                {showPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Action CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            id="login-submit-button"
          >
            <span>{submitting ? 'Authenticatiing...' : 'Sign In'}</span>
            <FaArrowRight className="w-3.5 h-3.5" />
          </button>

        </form>

        {/* Demo accounts hint helper */}
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-200/60 text-xs text-gray-500 space-y-1" id="login-helper60">
          <span className="font-semibold text-gray-700 block">💡 Quick Demo Accounts:</span>
          <p>• Client: <code className="bg-gray-200 px-1 rounded">user@shopnow.demo</code> / <code className="bg-gray-200 px-1 rounded">password123</code></p>
          <p>• Admin: <code className="bg-gray-200 px-1 rounded">admin@shopnow.demo</code> / <code className="bg-gray-200 px-1 rounded">admin123</code></p>
        </div>

        {/* Redirection Link to Register */}
        <div className="border-t border-gray-100 pt-4 text-center text-xs text-gray-500" id="login-footer-links">
          <span>Fresh here? </span>
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">
            Create an Account
          </Link>
        </div>

      </div>
    </div>
  );
}
