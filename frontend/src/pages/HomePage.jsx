/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaLaptop, FaChair, FaTshirt, FaUtensils, FaTruck, FaUndo, FaLock } from 'react-icons/fa';
import API from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

/**
 * HomePage
 * The primary entrance screen. Features a gradient hero showcase, 
 * categorized shortcut directories, an overview grid of 8 popular products,
 * and consumer service quality commitments.
 */
export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Fetch Featured Products
   * Queries the backend API for all products and logs the top 8 items for homepage display.
   */
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        const response = await API.get('/products', { params: { limit: 8 } });
        // The backend inherently sorts out-of-stock items to the bottom 
        // and newest items to the top, so we can just use the returned array!
        const productsData = response.data.products || [];
        setFeaturedProducts(productsData);
      } catch (error) {
        console.error('Error loading homepage catalog:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  // Structural categories with related react-icons
  const categoriesList = [
    { name: 'Electronics', icon: <FaLaptop className="w-6 h-6" />, color: 'bg-blue-100 text-blue-600 hover:bg-blue-200' },
    { name: 'Furniture', icon: <FaChair className="w-6 h-6" />, color: 'bg-amber-100 text-amber-600 hover:bg-amber-200' },
    { name: 'Clothing', icon: <FaTshirt className="w-6 h-6" />, color: 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' },
    { name: 'Kitchen', icon: <FaUtensils className="w-6 h-6" />, color: 'bg-pink-100 text-pink-600 hover:bg-pink-200' },
  ];

  // Store highlights assurances list
  const guarantees = [
    {
      title: 'Free Delivery',
      desc: 'Free express shipping on all orders over ₹499',
      icon: <FaTruck className="w-6 h-6 text-blue-600" />
    },
    {
      title: 'Easy Returns',
      desc: 'No questions asked 15-day refund coverage',
      icon: <FaUndo className="w-6 h-6 text-blue-600" />
    },
    {
      title: 'Secure Payment',
      desc: 'Industry standard encrypted checkout gateways',
      icon: <FaLock className="w-6 h-6 text-blue-600" />
    }
  ];

  return (
    <div className="space-y-12 pb-16" id="home-page-container">
      
      {/* 1. Hero Gradient Showcase Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white rounded-3xl p-8 md:p-14 shadow-sm min-h-[300px] flex items-center" id="homepage-hero-section">
        <div className="relative z-10 max-w-xl space-y-5">
          <span className="inline-block bg-white/10 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full text-blue-105 border border-white/10">
            Summer Season Super Sale
          </span>
          <h1 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight leading-tight text-white">
            Upgrade Your Tech & Living Space.
          </h1>
          <p className="text-sm md:text-base text-blue-100/90 leading-relaxed max-w-md">
            Get up to 40% off on premium electronic controllers, ergonomic posture desks, comfy autumn apparel, and active kitchen appliances with free delivery.
          </p>
          <div className="pt-2">
            <Link 
              to="/products"
              className="bg-white text-blue-600 font-bold px-6 py-2.5 rounded-xl hover:bg-blue-50 active:scale-95 transition-all text-sm shadow-md cursor-pointer inline-block"
              id="hero-cta-explore"
            >
              Shop Now
            </Link>
          </div>
        </div>
        
        {/* Subtle decorative circles */}
        <div className="absolute right-[-40px] top-[-40px] w-80 h-80 bg-white opacity-5 rounded-full blur-xl"></div>
        <div className="absolute right-[60px] bottom-[-80px] w-64 h-64 bg-blue-350 opacity-15 rounded-full blur-2xl"></div>
      </section>

      {/* 2. Top Categories Icon Directory */}
      <section className="space-y-5" id="categories-directory-section">
        <div className="text-center max-w-md mx-auto space-y-1">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">Shop by Category</h2>
          <p className="text-xs text-slate-400">Discover premium selections curated specifically for your modern lifestyle needs.</p>
        </div>
        
        <div className="flex flex-wrap gap-4 justify-center items-center pt-2" id="categories-grid">
          {categoriesList.map((category) => (
            <button
              key={category.name}
              onClick={() => navigate(`/products/category/${category.name}`)}
              className="flex items-center gap-3 px-5 py-3.5 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-500 hover:text-blue-650 transition-all cursor-pointer group"
              id={`category-btn-${category.name}`}
            >
              <div className={`p-2 rounded-lg ${category.color.split(' ')[0]} text-blue-650 transition-transform group-hover:scale-110 flex items-center justify-center`}>
                {category.icon}
              </div>
              <span className="text-sm font-bold text-slate-700 transition-colors group-hover:text-blue-650">
                {category.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Products Gallery */}
      <section className="space-y-6" id="featured-gallery-section">
        <div className="flex items-end justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight font-display">Featured Products</h2>
            <p className="text-xs text-slate-400">Handpicked everyday products currently trending in our catalog.</p>
          </div>
          <Link 
            to="/products"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-all uppercase tracking-wider bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100"
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Refining trending catalog items..." />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6" id="featured-products-grid">
            {featuredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Why Shop With Us (Service assurances cards) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs" id="why-shop-with-us-section">
        <div className="text-center max-w-md mx-auto space-y-1 mb-8" id="why-shop-header">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight font-display">Why Trust ShopNow?</h2>
          <p className="text-xs text-slate-400">Providing safe, efficient, and satisfactory retail logistics since day one.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="why-shop-guarantees-grid">
          {guarantees.map((item, index) => (
            <div 
              key={index} 
              className="flex items-start gap-4 p-5 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-200 text-left"
              id={`why-shop-card-${index}`}
            >
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0 border border-blue-100 shadow-sm">
                {item.icon}
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800 font-sans mb-1">{item.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
