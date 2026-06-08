/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaShoppingCart, FaHeart, FaRegHeart, FaArrowLeft, FaStar, FaShieldAlt } from 'react-icons/fa';
import API from '../api/axios.js';
import { addToCart } from '../redux/slices/cartSlice.js';
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

/**
 * ProductDetailPage
 * Explores full item information inside rich descriptive modules.
 * Incorporates active quantity steppers, favoriting hearts, stock limits, and related details.
 */
export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState(null);

  // Check wishlist status from store state
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = product ? wishlistItems.some((item) => item._id === product._id) : false;

  const currentUser = useSelector((state) => state.auth.user);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const hasReviewed = currentUser 
    ? reviews.some((r) => r.user === currentUser.id || r.user === currentUser._id) 
    : false;

  /**
   * Fetch Single Product Data
   * Calls `/products/:id` to gather specific catalog variables.
   */
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const response = await API.get(`/products/${id}`);
        setProduct(response.data);
        setActiveImage(response.data.image);
      } catch (error) {
        console.error('Error fetching product details:', error);
        toast.error('Could not locate item listing.');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      try {
        const response = await API.get(`/products/${id}/reviews`);
        setReviews(response.data);
      } catch (error) {
        console.error('Error fetching product reviews:', error);
      }
    };

    fetchProductDetails();
    fetchReviews();
  }, [id, navigate]);

  /**
   * Increment and decrement local state selections
   */
  const handleQuantityChange = (modifier) => {
    const nextVal = quantity + modifier;
    const maxStock = 5; // Hard limit set to 5 per order for safety
    if (nextVal >= 1 && nextVal <= maxStock) {
      setQuantity(nextVal);
    } else if (nextVal > maxStock) {
      toast.error(`Maximum quantity allowed per order is ${maxStock}`);
    }
  };

  /**
   * Put current items count within the Redux shopping cart
   */
  const handleAddToCart = () => {
    if (!product) return;
    if (!product.inStock) {
      toast.error('Out of Stock');
      return;
    }

    dispatch(addToCart({ ...product, quantity }));
    toast.success(`${quantity} x ${product.name} added to cart!`);
  };

  /**
   * Toggle item favoriting lists
   */
  const handleWishlistToggle = () => {
    if (isWishlisted) {
      dispatch(removeFromWishlist(product._id));
      toast.success('Removed from wishlist');
    } else {
      dispatch(addToWishlist(product));
      toast.success('Added to wishlist');
    }
  };

  /**
   * Submit Review
   */
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please provide a comment.');
      return;
    }
    try {
      setReviewLoading(true);
      const res = await API.post(`/products/${id}/reviews`, { rating: reviewRating, comment });
      toast.success('Review submitted successfully!');
      
      setComment('');
      setReviewRating(5);
      
      // Fetch product details again to update the top star ratings
      const updatedResponse = await API.get(`/products/${id}`);
      setProduct(updatedResponse.data);

      // Fetch reviews again to get the new review with proper formatting
      const reviewsResponse = await API.get(`/products/${id}/reviews`);
      setReviews(reviewsResponse.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Retrieving listing detail files..." />;
  }

  if (!product) {
    return (
      <div className="text-center py-24" id="detail-not-found">
        <h3 className="text-xl font-bold">Product listing was not found.</h3>
        <Link to="/products" className="text-blue-600 hover:underline mt-2 inline-block">
          Return to directory
        </Link>
      </div>
    );
  }

  // Ratings
  const ratingValue = product.rating || 0;
  const numReviews = product.numReviews || 0;

  return (
    <div className="space-y-6 pb-20 text-left" id="listing-details-container">
      
      {/* Back button redirection link */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors cursor-pointer"
          id="detail-back-button"
        >
          <FaArrowLeft className="w-3 h-3" />
          <span>Back</span>
        </button>
      </div>

      {/* Detail Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 bg-white rounded-2xl border border-gray-150 p-6 md:p-10 shadow-xs" id="detail-card">
        
        {/* Left Side: Photo Frame container */}
        <div className="flex flex-col gap-4">
          <div className="h-[320px] md:h-[450px] bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex items-center justify-center relative shadow-xs">
            <img 
              src={activeImage || product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'} 
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-opacity duration-300"
              id="detail-main-image"
            />
            {isWishlisted && (
              <span className="absolute top-4 left-4 bg-red-50 border border-red-200 text-red-600 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1">
                <FaHeart className="w-2.5 h-2.5" />
                Wishlisted
              </span>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.images && product.images.length > 0 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
              <button 
                onClick={() => setActiveImage(product.image)}
                className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 overflow-hidden transition-all cursor-pointer ${activeImage === product.image ? 'border-blue-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={product.image} className="w-full h-full object-cover" alt="Main Thumbnail" referrerPolicy="no-referrer" />
              </button>
              {product.images.map((imgUrl, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(imgUrl)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 overflow-hidden transition-all cursor-pointer ${activeImage === imgUrl ? 'border-blue-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img src={imgUrl} className="w-full h-full object-cover" alt={`Gallery ${idx}`} referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Description and buying operators */}
        <div className="flex flex-col justify-between space-y-6" id="detail-metadata">
          
          <div className="space-y-4">
            {/* Category and Heart toggle triggers */}
            <div className="flex items-center justify-between">
              <span className="text-xs bg-blue-50 border border-blue-150 text-blue-700 font-bold tracking-wider rounded-full px-3 py-1 uppercase font-sans">
                {product.category}
              </span>
              
              {isAuthenticated && (
                <button
                  onClick={handleWishlistToggle}
                  className={`p-2.5 rounded-full border shadow-sm transition-all cursor-pointer ${
                    isWishlisted 
                      ? 'bg-red-50 text-red-500 border-red-100 scale-105' 
                      : 'bg-gray-50 text-gray-400 border-gray-200 hover:scale-105 hover:text-red-500'
                  }`}
                  id="detail-wishlist-trigger"
                  title={isWishlisted ? 'Remove from wishlist' : 'Save for later'}
                >
                  {isWishlisted ? <FaHeart className="w-5 h-5 fill-current" /> : <FaRegHeart className="w-5 h-5" />}
                </button>
              )}
            </div>

            {/* Product Heading */}
            <h1 className="text-xl md:text-3xl font-extrabold text-gray-800 tracking-tight leading-tight" id="detail-product-name">
              {product.name}
            </h1>

            {/* Star ratings score */}
            <div className="flex items-center gap-2">
              {numReviews === 0 ? (
                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">No ratings yet</span>
              ) : (
                <>
                  <div className="flex text-amber-400 text-sm">
                    {Array.from({ length: 5 }).map((_, index) => {
                      const starVal = index + 1;
                      return (
                        <FaStar 
                          key={index} 
                          className={starVal <= ratingValue ? 'fill-current' : 'text-gray-200'} 
                        />
                      );
                    })}
                  </div>
                  <span className="text-xs font-bold text-gray-500">
                    {ratingValue} Ratings / {numReviews} verified reviews
                  </span>
                </>
              )}
            </div>

            {/* Divider lines */}
            <div className="border-t border-gray-150 pb-2"></div>

            {/* Pricing Tag */}
            <div className="space-y-1">
              <span className="text-xs text-gray-400 font-semibold block">Retail Price (Inclusive of all taxes)</span>
              <span className="text-3xl font-black text-gray-900 font-display">
                ₹{product.price?.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Core Description Text */}
            <div className="space-y-1 pt-2">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Product Highlights</h4>
              <p className="text-sm text-gray-500 leading-relaxed max-w-md">
                {product.description || "No specific design details listed. This high-performance Everyday Essential features lightweight durable craftsmanship constructed with safety-first industrial standards."}
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-150">
            
            {/* Inventory Status & quantity counter layout */}
            <div className="flex items-center justify-between gap-4">
              
              <div className="space-y-1">
                <span className="text-xs text-gray-400 font-semibold block">Inventory Status</span>
                {!product.inStock ? (
                  <span className="inline-block text-xs font-bold bg-red-50 text-red-600 border border-red-150 rounded-md px-2.5 py-1">
                    Sold Out
                  </span>
                ) : (
                  <span className="inline-block text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-150 rounded-md px-2.5 py-1">
                    In Stock
                  </span>
                )}
              </div>

              {/* Quantity click indicators */}
              {product.inStock && (
                <div className="space-y-1 text-right">
                  <span className="text-xs text-gray-400 font-semibold block">Select Quantity</span>
                  <div className="inline-flex items-center border border-gray-200 rounded-lg bg-gray-50 overflow-hidden">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      className="px-3 py-1.5 hover:bg-gray-150 text-gray-500 transition-colors font-bold cursor-pointer"
                      id="detail-qty-decrease"
                    >
                      -
                    </button>
                    <span className="px-4 text-sm font-bold text-gray-750 min-w-[28px] text-center" id="detail-qty-value">
                      {quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      className="px-3 py-1.5 hover:bg-gray-150 text-gray-500 transition-colors font-bold cursor-pointer"
                      id="detail-qty-increase"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Buying Action buttons */}
            <div className="pt-2 flex gap-4">
              {!product.inStock ? (
                <button
                  disabled
                  className="w-full bg-gray-200 text-gray-400 font-bold py-3.5 rounded-lg text-sm cursor-not-allowed"
                >
                  Temporarily Unavailable
                </button>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-lg text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
                  id="detail-add-to-cart"
                >
                  <FaShoppingCart className="w-4 h-4" />
                  <span>Add to Shopping Cart</span>
                </button>
              )}
            </div>

            {/* Safe purchasing guarantees */}
            <div className="bg-gray-50 rounded-xl p-3 flex items-center justify-center gap-2 border border-gray-150/80 text-[11px] text-gray-400" id="detail-assurance-badge">
              <FaShieldAlt className="w-3.5 h-3.5 text-blue-500" />
              <span>ShopNow secure protection guarantee. Assured warranty included.</span>
            </div>

          </div>

        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-10 shadow-xs" id="detail-reviews-section">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Write a Review Form */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="font-bold text-sm text-gray-700 uppercase tracking-wide">Write a Review</h3>
            
            {hasReviewed ? (
              <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100 text-center">
                <p className="text-sm text-emerald-700 font-bold mb-1">You've Reviewed This</p>
                <p className="text-xs text-emerald-600">Thanks for sharing your feedback with the community!</p>
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-500">Share your thoughts with other customers. Only users who have purchased and received this product can review.</p>
                
                <form onSubmit={handleReviewSubmit} className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 block">Your Rating</label>
                    <div className="flex text-amber-400 text-xl gap-1">
                      {Array.from({ length: 5 }).map((_, index) => {
                        const starVal = index + 1;
                        return (
                          <FaStar 
                            key={index}
                            className={`cursor-pointer transition-colors ${starVal <= (hoverRating || reviewRating) ? 'fill-current' : 'text-gray-200'}`}
                            onMouseEnter={() => setHoverRating(starVal)}
                            onMouseLeave={() => setHoverRating(null)}
                            onClick={() => setReviewRating(starVal)}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 block">Your Review</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="What did you like or dislike?"
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 min-h-[100px]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-lg text-sm transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {reviewLoading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Past Reviews List */}
          <div className="lg:col-span-2 space-y-5">
            {reviews.length === 0 ? (
              <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-100">
                <p className="text-sm text-gray-500 font-medium">No reviews yet. Be the first to review this product!</p>
              </div>
            ) : (
              <div className="space-y-5">
                {reviews.map((rev) => (
                  <div key={rev._id} className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                          {rev.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">{rev.name}</p>
                          <p className="text-[10px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex text-amber-400 text-xs">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FaStar key={i} className={i + 1 <= rev.rating ? 'fill-current' : 'text-gray-200'} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </div>
      </div>

    </div>
  );
}
