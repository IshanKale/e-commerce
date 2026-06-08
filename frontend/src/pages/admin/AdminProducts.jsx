/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { FaBoxes, FaPlus, FaTrash, FaEdit, FaTimes, FaUndo } from 'react-icons/fa';
import API from '../../api/axios.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

/**
 * AdminProducts
 * Complete administrative component for inventory management.
 * Renders addition lists, updates existing properties, and handles deletions.
 */
export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProdId, setEditingProdId] = useState(null); // Triggers edit mode when populated

  // Standard blank form attributes
  const blankForm = {
    name: '',
    price: '',
    description: '',
    category: 'Electronics',
    image: '',
    images: '',
    stock: ''
  };

  const [formData, setFormData] = useState(blankForm);
  const [saving, setSaving] = useState(false);

  /**
   * Sync complete catalog listing
   */
  const refetchCatalog = async () => {
    try {
      setLoading(true);
      const response = await API.get('/products/admin/all');
      setProducts(response.data);
    } catch (err) {
      console.error('Error listing administrator inventories:', err);
      toast.error('Failure reloading catalog metadata');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetchCatalog();
  }, []);

  /**
   * Monitor form input typing
   */
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Open edit modal / focus form with target product inputs loaded
   */
  const handleEditFocus = (p) => {
    setEditingProdId(p._id);
    setFormData({
      name: p.name,
      price: p.price,
      description: p.description || '',
      category: p.category || 'Electronics',
      image: p.image || '',
      images: p.images ? p.images.join(', ') : '',
      stock: p.stock
    });
    // Scroll window smoothly to form focus
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Abort Edit Mode focus resetting forms
   */
  const handleCancelEditing = () => {
    setEditingProdId(null);
    setFormData(blankForm);
  };

  /**
   * Submit additions or updates
   * Differentiates network call targets by verifying editingProdId existence.
   */
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const { name, price, description, category, image, images, stock } = formData;

    if (!name.trim() || !price || !category || !stock) {
      toast.error('Please specify Name, Price, Category and Stock parameters');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: name ? name.trim() : '',
        price: Number(price),
        description: description ? description.trim() : '',
        category,
        image: image ? image.trim() : '',
        images: images ? images.split(',').map(url => url.trim()).filter(url => url !== '') : [],
        stock: Number(stock)
      };

      if (editingProdId) {
        // Run Edit Update PUT call
        await API.put(`/products/${editingProdId}`, payload);
        toast.success('Product updated successfully!');
      } else {
        // Run Create Addition POST call
        await API.post('/products', payload);
        toast.success(`${name} added to catalog!`);
      }

      setFormData(blankForm);
      setEditingProdId(null);
      refetchCatalog(); // Reload table indexes
    } catch (err) {
      console.error('Form submission failure:', err);
      toast.error('Inventory submission failed. Check formats.');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Evict Product listing from database
   */
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product?')) {
      return;
    }

    try {
      setLoading(true);
      await API.delete(`/products/${productId}`);
      toast.success('Product deleted successfully');
      refetchCatalog();
    } catch (err) {
      console.error('Failure removing product record:', err);
      toast.error('Delete request rejected by database.');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Electronics', 'Furniture', 'Clothing', 'Kitchen'];

  return (
    <div className="space-y-8 pb-20 text-left" id="admin-inventory-page">
      
      {/* Page Header */}
      <div className="border-b border-gray-150 pb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4" id="inventory-header">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-800 font-display flex items-center gap-1.5">
            <FaBoxes className="text-blue-600 w-5 h-5" />
            <span>Manage Products Catalog</span>
          </h1>
          <p className="text-xs text-gray-400 font-sans">Introduce new items, adjust retail pricing details, or deplete inventory records.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="inventory-main-portal">
        
        {/* Form panel Column - Anchored on Left (Col span 1) */}
        <div className="lg:col-span-1" id="inventory-form-column">
          <div className="bg-white rounded-2xl border border-gray-155 p-6 shadow-sm space-y-6 sticky top-20">
            
            <div className="border-b border-gray-100 pb-2.5 flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-gray-800">
                {editingProdId ? '🔧 Edit Product Details' : '✨ Add New Product'}
              </h3>
              {editingProdId && (
                <button
                  onClick={handleCancelEditing}
                  className="text-gray-450 hover:text-red-500 font-bold text-xs flex items-center gap-1 cursor-pointer"
                  title="Quit edit focus"
                >
                  <FaTimes className="w-2.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" id="catalog-write-form">
              
              {/* Name */}
              <div className="space-y-0.5 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Product Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Noise Canceling Headphones"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs leading-normal focus:outline-none focus:border-blue-500 text-gray-850"
                />
              </div>

              {/* Price and Stock row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-0.5 text-left">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Price (INR)</label>
                  <input
                    type="number"
                    name="price"
                    required
                    min="1"
                    placeholder="2499"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs leading-normal focus:outline-none focus:border-blue-500 text-gray-850"
                  />
                </div>
                <div className="space-y-0.5 text-left">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stock Units</label>
                  <input
                    type="number"
                    name="stock"
                    required
                    min="1"
                    placeholder="10"
                    value={formData.stock}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs leading-normal focus:outline-none focus:border-blue-500 text-gray-850"
                  />
                </div>
              </div>

              {/* Category selector */}
              <div className="space-y-0.5 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-lg text-xs tracking-wide focus:outline-none focus:border-blue-500 text-gray-800"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Image URL link */}
              <div className="space-y-0.5 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Main Thumbnail URL</label>
                <input
                  type="url"
                  name="image"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formData.image}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs leading-normal focus:outline-none focus:border-blue-500 text-gray-850"
                />
              </div>

              {/* Additional Images */}
              <div className="space-y-0.5 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Additional Gallery Images (Comma Separated)</label>
                <textarea
                  name="images"
                  rows="2"
                  placeholder="https://img1.jpg, https://img2.jpg..."
                  value={formData.images}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs leading-normal focus:outline-none focus:border-blue-500 text-gray-850"
                ></textarea>
              </div>

              {/* Description */}
              <div className="space-y-0.5 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  placeholder="Immersive high-fidelity sound. Features active noise cancellation..."
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs leading-normal focus:outline-none focus:border-blue-500 text-gray-850"
                ></textarea>
              </div>

              {/* Submit triggers action container */}
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-450 text-white font-bold py-2.5 rounded-lg text-xs transition shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                id="catalog-submit-trigger"
              >
                {editingProdId ? <FaUndo className="w-2.5" /> : <FaPlus className="w-2.5" />}
                <span>{saving ? 'Saving changes...' : (editingProdId ? 'Update Product Listing' : 'Publish Product Listing')}</span>
              </button>

            </form>

          </div>
        </div>

        {/* Inventory Indexes Interactive Table Column - Large panel on Right (Col span 2) */}
        <div className="lg:col-span-2 space-y-4" id="inventory-table-column">
          <div className="flex justify-between items-center text-xs text-gray-450 px-1">
            <span>Listing all active catalog items details</span>
            <span>Count: <b>{products.length}</b> variants</span>
          </div>

          {loading ? (
            <LoadingSpinner message="Consulting products indices indexes..." />
          ) : products.length === 0 ? (
            <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center" id="empty-inventory-alert">
              <span className="text-2xl block mb-2">📦</span>
              <h4 className="font-bold text-gray-700">Catalog is Empty</h4>
              <p className="text-xs text-gray-400">Add some products using the form on the left to start selling!</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-150 rounded-xl overflow-hidden shadow-xs overflow-x-auto" id="inventory-indexes-scrollbox">
              <table className="w-full text-xs text-left text-gray-500 table-auto min-w-[500px]" id="catalog-products-table">
                
                {/* Table Header */}
                <thead className="bg-gray-50 border-b border-gray-150 text-gray-700 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th scope="col" className="px-4 py-3">Product details</th>
                    <th scope="col" className="px-4 py-3">Category</th>
                    <th scope="col" className="px-4 py-3 text-right">Price</th>
                    <th scope="col" className="px-4 py-3 text-center">Stock</th>
                    <th scope="col" className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>

                {/* Table rows */}
                <tbody className="divide-y divide-gray-100 font-medium" id="inventory-table-rows">
                  {products.map((p) => (
                    <tr 
                      key={p._id} 
                      className={`hover:bg-gray-50/50 transition-colors ${
                        editingProdId === p._id ? 'bg-blue-50/20' : ''
                      }`}
                    >
                      {/* Photo + Description row */}
                      <td className="px-4 py-3.5 flex items-center gap-3">
                        <img 
                          src={p.image} 
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-cover border border-gray-150 rounded-md flex-shrink-0" 
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-800 line-clamp-1 max-w-[150px] md:max-w-[200px]" title={p.name}>
                            {p.name}
                          </p>
                          <span className="text-[10px] font-mono font-normal text-gray-400">ID: {p._id}</span>
                        </div>
                      </td>

                      {/* Category row */}
                      <td className="px-4 py-3.5 uppercase font-bold tracking-wide text-gray-400 text-[10px]">
                        {p.category}
                      </td>

                      {/* Retail price row */}
                      <td className="px-4 py-3.5 text-right font-bold text-gray-800 font-display">
                        ₹{p.price?.toLocaleString('en-IN')}
                      </td>

                      {/* Stock elements */}
                      <td className="px-4 py-3.5 text-center">
                        <span className={`px-2 py-0.5 rounded-md font-bold ${
                          p.stock <= 0 
                            ? 'bg-red-50 text-red-650' 
                            : p.stock <= 5 
                              ? 'bg-amber-50 text-amber-700' 
                              : 'bg-emerald-50 text-emerald-650'
                        }`}>
                          {p.stock} units
                        </span>
                      </td>

                      {/* Actions toolbar */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="inline-flex gap-1.5 justify-center">
                          <button
                            onClick={() => handleEditFocus(p)}
                            className="p-1.5 rounded-md bg-blue-50 border border-blue-100 text-blue-600 hover:text-white hover:bg-blue-600 transition-colors cursor-pointer"
                            title="Edit product parameters"
                          >
                            <FaEdit className="w-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="p-1.5 rounded-md bg-red-50 border border-red-100 text-red-650 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
                            title="Evict product listings"
                          >
                            <FaTrash className="w-3" />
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

    </div>
  );
}
