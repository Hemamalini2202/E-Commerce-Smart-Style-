import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Star, Sparkles, Scale } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, onCompareClick, isCompared }) => {
  const navigate = useNavigate();
  const { user, toggleWishlist, isInWishlist } = useAuth();
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const isBookmarked = isInWishlist(product._id);

  const handleWishlist = async (e) => {
    e.stopPropagation();
    if (!user) {
      alert('Please log in to add items to your wishlist!');
      navigate('/login');
      return;
    }

    setWishlistLoading(true);
    await toggleWishlist(product._id);
    setWishlistLoading(false);
  };

  const handleCompare = (e) => {
    e.stopPropagation();
    if (onCompareClick) {
      onCompareClick(product);
    }
  };

  return (
    <div
      onClick={() => navigate(`/product/${product._id}`)}
      className="group relative flex flex-col glass-panel rounded-2xl overflow-hidden shadow-premium border border-slate-200/50 dark:border-slate-800/30 hover:border-accent-500/50 dark:hover:border-accent-400/50 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
    >
      {/* Discount/Trending Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
        {discount > 0 && (
          <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            {discount}% Off
          </span>
        )}
        {product.trending && (
          <span className="bg-gradient-to-r from-accent-500 to-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider">
            <Sparkles size={8} /> Trending
          </span>
        )}
      </div>

      {/* Action Buttons: Wishlist & Compare */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <button
          onClick={handleWishlist}
          disabled={wishlistLoading}
          className={`p-2 rounded-full shadow-md backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95 ${
            isBookmarked
              ? 'bg-red-500 text-white'
              : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:text-red-500'
          }`}
        >
          <Heart size={14} className={isBookmarked ? 'fill-current' : ''} />
        </button>

        {onCompareClick && (
          <button
            onClick={handleCompare}
            className={`p-2 rounded-full shadow-md backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95 ${
              isCompared
                ? 'bg-accent-500 text-white'
                : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:text-accent-500'
            }`}
            title="Compare Product"
          >
            <Scale size={14} />
          </button>
        )}
      </div>

      {/* Product Image Area */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Hover Sizes Overlay */}
        <div className="absolute bottom-0 inset-x-0 bg-slate-950/70 backdrop-blur-sm p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
            Available Sizes
          </p>
          <div className="flex flex-wrap gap-1">
            {product.sizes.map((size) => (
              <span
                key={size}
                className="bg-white/10 text-white text-[10px] font-bold px-2 py-0.5 rounded"
              >
                {size}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Product Text details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">
            {product.category}
          </span>
          <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-accent-500 dark:group-hover:text-accent-400 transition-colors">
            {product.name}
          </h3>
        </div>

        {/* Rating Stars & Count */}
        <div className="flex items-center gap-1.5 text-xs">
          <div className="flex items-center text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={11}
                className={
                  i < Math.floor(product.ratings || 0)
                    ? 'fill-current'
                    : 'text-slate-300 dark:text-slate-700'
                }
              />
            ))}
          </div>
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {product.ratings.toFixed(1)} ({product.numReviews})
          </span>
        </div>

        {/* Price Tag bar */}
        <div className="flex items-baseline justify-between pt-1 border-t border-slate-200/40 dark:border-slate-800/20">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900 dark:text-slate-50">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          {product.stock === 0 ? (
            <span className="text-[10px] font-bold text-red-500 dark:text-red-400 uppercase tracking-wide">
              Sold Out
            </span>
          ) : product.stock < 5 ? (
            <span className="text-[10px] font-bold text-orange-500 dark:text-orange-400 uppercase tracking-wide">
              Only {product.stock} left
            </span>
          ) : (
            <span className="text-[10px] font-bold text-green-500 dark:text-green-400 uppercase tracking-wide">
              In Stock
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
