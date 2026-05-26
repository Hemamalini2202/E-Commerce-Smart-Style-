import React from 'react';
import { X, Scale, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ComparisonDrawer = ({ isOpen, items, onClose, onRemoveItem }) => {
  const { addToCart } = useCart();

  if (!isOpen || items.length === 0) return null;

  const handleQuickAdd = async (product) => {
    // Default to first size and first color available
    const size = product.sizes[0] || 'One Size';
    const color = product.colors[0] || { name: 'Standard', code: '#000000' };
    const res = await addToCart(product._id, 1, size, color);
    alert(res.message);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 glass-panel border-t border-slate-200 dark:border-slate-800/80 shadow-2xl rounded-t-3xl max-h-[85vh] overflow-y-auto animate-slide-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center gap-2">
            <Scale className="text-accent-500" size={20} />
            <h2 className="text-lg font-bold tracking-tight">Compare Products ({items.length}/3)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-sm">
          {/* Attributes Labels Column */}
          <div className="hidden md:flex flex-col justify-between py-2 pr-4 border-r border-slate-200/50 dark:border-slate-800/50 text-slate-400 font-bold uppercase tracking-wider space-y-2">
            <div className="h-44 flex items-end">Item Summary</div>
            <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20">Category</div>
            <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20">Price</div>
            <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20">Rating</div>
            <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20">Colors</div>
            <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20">Sizes</div>
            <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20">Inventory</div>
            <div className="py-2">Buy Now</div>
          </div>

          {/* Items columns */}
          {items.map((item) => (
            <div
              key={item._id}
              className="relative flex flex-col justify-between space-y-2 p-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/20"
            >
              {/* Close individual item */}
              <button
                onClick={() => onRemoveItem(item._id)}
                className="absolute top-2 right-2 z-10 p-1 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-red-500 hover:text-white transition-colors"
                title="Remove from comparison"
              >
                <X size={12} />
              </button>

              {/* Item Card header */}
              <div className="h-44 flex flex-col items-center text-center space-y-2">
                <img
                  src={item.images[0]}
                  alt={item.name}
                  className="h-24 w-18 object-cover rounded-lg shadow"
                />
                <h3 className="font-semibold text-xs line-clamp-2">{item.name}</h3>
              </div>

              {/* Category */}
              <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20 flex justify-between md:block">
                <span className="md:hidden text-slate-400 font-bold uppercase tracking-wider mr-2">Category:</span>
                <span>{item.category}</span>
              </div>

              {/* Price */}
              <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20 flex justify-between md:block font-bold">
                <span className="md:hidden text-slate-400 font-bold uppercase tracking-wider mr-2">Price:</span>
                <span className="text-accent-500 dark:text-accent-400">${item.price.toFixed(2)}</span>
              </div>

              {/* Rating */}
              <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20 flex justify-between md:block">
                <span className="md:hidden text-slate-400 font-bold uppercase tracking-wider mr-2">Rating:</span>
                <span>★ {item.ratings.toFixed(1)} ({item.numReviews} Reviews)</span>
              </div>

              {/* Colors */}
              <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20 flex justify-between md:block">
                <span className="md:hidden text-slate-400 font-bold uppercase tracking-wider mr-2">Colors:</span>
                <div className="flex gap-1 justify-end md:justify-start">
                  {item.colors.map((color) => (
                    <span
                      key={color.name}
                      className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-700"
                      style={{ backgroundColor: color.code }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20 flex justify-between md:block text-xs text-slate-500 dark:text-slate-400">
                <span className="md:hidden text-slate-400 font-bold uppercase tracking-wider mr-2">Sizes:</span>
                <span>{item.sizes.join(', ')}</span>
              </div>

              {/* Stock */}
              <div className="py-2 border-b border-slate-200/20 dark:border-slate-800/20 flex justify-between md:block">
                <span className="md:hidden text-slate-400 font-bold uppercase tracking-wider mr-2">Stock:</span>
                <span className={item.stock > 0 ? 'text-green-500' : 'text-red-500'}>
                  {item.stock > 0 ? `In Stock (${item.stock})` : 'Out of Stock'}
                </span>
              </div>

              {/* Quick Buy Add to Cart */}
              <div className="pt-2">
                <button
                  onClick={() => handleQuickAdd(item)}
                  disabled={item.stock === 0}
                  className="w-full flex items-center justify-center gap-1.5 bg-accent-600 hover:bg-accent-700 text-white rounded-lg py-2 font-semibold text-xs transition-colors disabled:opacity-50"
                >
                  <ShoppingCart size={12} /> Add to Cart
                </button>
              </div>
            </div>
          ))}

          {/* Slots placeholders if less than 3 items */}
          {items.length < 3 &&
            Array.from({ length: 3 - items.length }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="hidden md:flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-400"
              >
                <Scale size={24} className="mb-2 opacity-40 animate-pulse-subtle" />
                <p className="text-xs font-semibold uppercase tracking-wider">Select another product</p>
                <p className="text-[10px] text-slate-500 mt-1">Add items from catalog or details to compare</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ComparisonDrawer;
