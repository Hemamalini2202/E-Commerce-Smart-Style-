import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Shield, RefreshCw, Truck, Sparkles } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { DetailSkeleton } from '../components/SkeletonLoader';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { user, toggleWishlist, isInWishlist, addRecentlyViewedLocally } = useAuth();
  const { addToCart } = useCart();

  // Core product details states
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  // User selections
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cartLoading, setCartLoading] = useState(false);

  // Review submission form states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');

  // Fetch product information
  const fetchProductData = async () => {
    try {
      setLoading(true);
      // Fetch product details
      const detailRes = await API.get(`/products/${id}`);
      if (detailRes.data.success) {
        const prod = detailRes.data.product;
        setProduct(prod);
        // Default select first color and size
        if (prod.sizes && prod.sizes.length > 0) setSelectedSize(prod.sizes[0]);
        if (prod.colors && prod.colors.length > 0) setSelectedColor(prod.colors[0]);

        // Push to recently viewed (both locally and backend)
        addRecentlyViewedLocally(prod);
      }

      // Fetch reviews
      const reviewsRes = await API.get(`/reviews/${id}`);
      if (reviewsRes.data.success) {
        setReviews(reviewsRes.data.reviews);
      }

      // Fetch AI similar recommendations
      const recsRes = await API.get(`/products/${id}/recommendations`);
      if (recsRes.data.success) {
        setRecommendations(recsRes.data.recommendations.slice(0, 4));
      }
    } catch (err) {
      console.error('Error fetching details page:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData();
    // Reset review form and quantity
    setQuantity(1);
    setReviewComment('');
    setReviewRating(5);
    setReviewSuccess('');
    setReviewError('');
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      alert('Please log in to add items to your cart!');
      navigate('/login');
      return;
    }

    setCartLoading(true);
    const res = await addToCart(product._id, quantity, selectedSize, selectedColor);
    setCartLoading(false);
    alert(res.message);
  };

  const handleWishlist = async () => {
    if (!user) {
      alert('Please log in to bookmark items!');
      navigate('/login');
      return;
    }
    await toggleWishlist(product._id);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!user) {
      setReviewError('Please login to post reviews.');
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError('Please type in your review comment.');
      return;
    }

    try {
      setReviewLoading(true);
      const res = await API.post(`/reviews/${product._id}`, {
        rating: reviewRating,
        comment: reviewComment
      });

      if (res.data.success) {
        setReviewSuccess(res.data.message);
        setReviewComment('');
        // Reload reviews & product rating average
        const reviewsReload = await API.get(`/reviews/${product._id}`);
        setReviews(reviewsReload.data.reviews);

        const detailReload = await API.get(`/products/${product._id}`);
        setProduct(detailReload.data.product);
      }
    } catch (error) {
      setReviewError(error.response?.data?.message || 'Failed to submit review.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <DetailSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold uppercase">Product Not Found</h2>
        <button onClick={() => navigate('/catalog')} className="mt-4 bg-accent-600 px-6 py-2 rounded text-white text-xs">
          Return to Shop
        </button>
      </div>
    );
  }

  const isBookmarked = isInWishlist(product._id);
  const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16 font-sans">
      
      {/* core grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 animate-fade-in">
        
        {/* Left Column: Image Zoom Gallery */}
        <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden shadow-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 group">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
          {discountPercent > 0 && (
            <span className="absolute top-4 left-4 bg-red-500 text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              {discountPercent}% Off
            </span>
          )}
        </div>

        {/* Right Column: Specification panel & Cart adders */}
        <div className="space-y-6 flex flex-col justify-center">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">
              {product.category}
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">{product.name}</h1>
            
            {/* Stars count */}
            <div className="flex items-center gap-2 pt-1.5">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < Math.floor(product.ratings) ? 'fill-current' : 'text-slate-300 dark:text-slate-700'
                    }
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {product.ratings.toFixed(1)} ({reviews.length} Customer Reviews)
              </span>
            </div>
          </div>

          {/* Pricing bar */}
          <div className="flex items-baseline gap-3 pt-2">
            <span className="text-3xl font-black text-slate-900 dark:text-slate-50">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-sm text-slate-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-350 leading-relaxed border-t border-slate-200/50 dark:border-slate-800/40 pt-4">
            {product.description}
          </p>

          {/* Selectors Form */}
          <div className="space-y-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/40">
            {/* Color Bubbles */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Select Color: <span className="text-slate-900 dark:text-white ml-1">{selectedColor?.name}</span>
                </span>
                <div className="flex gap-2.5">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110 active:scale-95 ${
                        selectedColor?.name === color.name
                          ? 'border-accent-500 ring-2 ring-accent-500/20'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: color.code }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Select Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedSize === size
                          ? 'bg-accent-600 text-white font-extrabold shadow'
                          : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity select & Buy actions */}
            <div className="flex items-center gap-4 pt-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Quantity
                </span>
                <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-100 dark:bg-slate-900 px-1 py-0.5">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={product.stock === 0}
                    className="p-1 px-3 text-sm font-extrabold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold px-3 min-w-[20px] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    disabled={product.stock === 0}
                    className="p-1 px-3 text-sm font-extrabold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Add to Cart button */}
              <div className="flex-1 space-y-1">
                <span className="opacity-0 text-[10px] block">Space</span>
                <button
                  onClick={handleAddToCart}
                  disabled={cartLoading || product.stock === 0}
                  className="w-full flex items-center justify-center gap-2 bg-accent-600 hover:bg-accent-700 text-white rounded-xl py-3.5 font-bold text-xs uppercase tracking-wider shadow-lg disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95"
                >
                  {cartLoading ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : product.stock === 0 ? (
                    'Sold Out'
                  ) : (
                    <>
                      Add to Cart <ShoppingCart size={14} />
                    </>
                  )}
                </button>
              </div>

              {/* Wishlist toggle */}
              <div className="space-y-1">
                <span className="opacity-0 text-[10px] block">Space</span>
                <button
                  onClick={handleWishlist}
                  className={`p-3.5 rounded-xl border transition-all active:scale-90 ${
                    isBookmarked
                      ? 'bg-red-500 border-red-500 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-300 hover:text-red-500'
                  }`}
                  title="Save to Wishlist"
                >
                  <Heart size={16} className={isBookmarked ? 'fill-current' : ''} />
                </button>
              </div>
            </div>
          </div>

          {/* Secure / Logistics features lists */}
          <div className="grid grid-cols-3 gap-4 border-t border-slate-200/50 dark:border-slate-800/40 pt-6 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <Truck size={16} className="text-accent-500" />
              <div>
                <p className="text-slate-800 dark:text-white font-extrabold">Fast Delivery</p>
                <p className="text-[9px] lowercase font-normal text-slate-400">Within 3-5 business days</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw size={16} className="text-accent-500 animate-spin-slow" />
              <div>
                <p className="text-slate-800 dark:text-white font-extrabold">Easy Returns</p>
                <p className="text-[9px] lowercase font-normal text-slate-400">30-day trial refund window</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-accent-500" />
              <div>
                <p className="text-slate-800 dark:text-white font-extrabold">Secure Payments</p>
                <p className="text-[9px] lowercase font-normal text-slate-400">100% SSL encrypted terminal</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* REVIEWS & RATINGS BLOCK */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 border-t border-slate-200/50 dark:border-slate-800/40 pt-12">
        {/* Left Column: Aggregated overview & Reviews submissions */}
        <div className="space-y-6 lg:border-r lg:border-slate-200/50 lg:dark:border-slate-800/40 lg:pr-8">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight">Customer Feedbacks</h3>
            <p className="text-xs text-slate-400">Share your style experience with this item</p>
          </div>

          {/* Form */}
          <form onSubmit={handleReviewSubmit} className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-5 space-y-4">
            <h4 className="font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={12} className="text-accent-500" /> Write Review
            </h4>

            {reviewSuccess && <p className="text-xs text-green-500 font-bold">{reviewSuccess}</p>}
            {reviewError && <p className="text-xs text-red-500 font-bold">{reviewError}</p>}

            {/* Select Stars */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Rating Score</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((stars) => (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => setReviewRating(stars)}
                    className="hover:scale-110 transition-transform"
                  >
                    <Star
                      size={18}
                      className={
                        stars <= reviewRating ? 'fill-current text-amber-400' : 'text-slate-300 dark:text-slate-700'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* comment input */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Review Comments</span>
              <textarea
                required
                rows={3}
                placeholder="What did you think of the fabric, colors, fits or sizing?"
                value={reviewComment}
                onChange={(e) => setConfirmPassword && setReviewComment(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-accent-500"
              />
            </div>

            <button
              type="submit"
              disabled={reviewLoading}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl shadow transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {reviewLoading ? 'Submitting...' : 'Post Review'}
            </button>
          </form>
        </div>

        {/* Right Columns: Reviews listing */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-extrabold text-sm uppercase tracking-wider">Reviews Logs ({reviews.length})</h3>

          {reviews.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400">
              <p className="text-xs font-semibold">No Reviews Posted Yet</p>
              <p className="text-[10px] text-slate-500 mt-1">Be the very first client to review this item!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-4 rounded-2xl bg-slate-100/40 dark:bg-slate-900/30 border border-slate-200/30 dark:border-slate-800/20 space-y-2 animate-fade-in"
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold">{rev.userName}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={10}
                        className={i < rev.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-800'}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-350 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* AI SIMILAR PRODUCTS RECOMMENDATION SLIDER */}
      {recommendations.length > 0 && (
        <div className="space-y-6 border-t border-slate-200/50 dark:border-slate-800/40 pt-12">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest flex items-center gap-1.5">
              <Sparkles size={11} className="animate-spin-slow" /> Styled Together
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Similar Outfit Recommendations
            </h2>
            <p className="text-xs text-slate-400">
              AI recommendations matching fabric details, category cuts, and aesthetic coordinates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((recProd) => (
              <ProductCard
                key={recProd._id}
                product={recProd}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetail;
