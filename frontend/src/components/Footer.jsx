/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { FaInstagram, FaTwitter, FaFacebookF, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from 'react-icons/fa';

/**
 * Footer
 * Displays brand background, navigation helper directory links, address/contact options,
 * and social media widgets with uniform hover states.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white text-slate-500 font-sans border-t border-slate-200 mt-12 shadow-inner" id="global-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand/Tagline section */}
          <div className="space-y-4" id="footer-branding">
            <h3 className="text-xl font-bold font-display text-slate-900 tracking-tight italic">
              Shop<span className="text-blue-650">Now</span>
            </h3>
            <p className="text-sm leading-relaxed text-slate-500">
              Your preferred destination for everyday products. Explore fine electronics, comfortable home furniture, trending apparel, and essential kitchen utilities.
            </p>
            {/* Social media handles */}
            <div className="flex space-x-4 pt-2" id="footer-social-links">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center transition-all text-slate-500"
                aria-label="Facebook Link"
              >
                <FaFacebookF className="w-4 h-4" />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center transition-all text-slate-500"
                aria-label="Twitter Link"
              >
                <FaTwitter className="w-4 h-4" />
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center transition-all text-slate-500"
                aria-label="Instagram Link"
              >
                <FaInstagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links portal section */}
          <div className="space-y-4" id="footer-quick-links">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Useful Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-500 hover:text-blue-600 transition-colors">Home Base</Link>
              </li>
              <li>
                <Link to="/products" className="text-slate-500 hover:text-blue-600 transition-colors">All Products</Link>
              </li>
              <li>
                <Link to="/wishlist" className="text-slate-500 hover:text-blue-600 transition-colors">My Wishlist</Link>
              </li>
              <li>
                <Link to="/profile" className="text-slate-500 hover:text-blue-600 transition-colors">Profile Center</Link>
              </li>
            </ul>
          </div>

          {/* Categories index navigation section */}
          <div className="space-y-4" id="footer-categories-index">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Top Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/products/category/Electronics" className="text-slate-500 hover:text-blue-600 transition-colors">Electronics</Link>
              </li>
              <li>
                <Link to="/products/category/Furniture" className="text-slate-500 hover:text-blue-600 transition-colors">Furniture</Link>
              </li>
              <li>
                <Link to="/products/category/Clothing" className="text-slate-500 hover:text-blue-600 transition-colors">Clothing</Link>
              </li>
              <li>
                <Link to="/products/category/Kitchen" className="text-slate-500 hover:text-blue-600 transition-colors">Kitchen Essentials</Link>
              </li>
            </ul>
          </div>

          {/* Location/Addresses & customer contact information */}
          <div className="space-y-4" id="footer-support-directories">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Store Info</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="w-4 h-4 text-blue-650 mt-1 flex-shrink-0" />
                <span className="text-slate-500">128 Tech Park Hub, Bengaluru, Karnataka, 560001, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FaPhoneAlt className="w-4 h-4 text-blue-650 flex-shrink-0" />
                <span className="text-slate-500">+91 80 1234 5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FaEnvelope className="w-4 h-4 text-blue-650 flex-shrink-0" />
                <span className="text-slate-500 font-semibold text-blue-600">support@shopnow.demo</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider and copy rights */}
        <div className="border-t border-slate-200 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400" id="footer-coordination">
          <p>© {currentYear} ShopNow Inc. All Rights Reserved.</p>
          <div className="flex space-x-6">
            <a href="#terms" className="hover:text-blue-600 transition-colors">Terms of Use</a>
            <a href="#privacy" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#shipping" className="hover:text-blue-600 transition-colors">Shipping Details</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
