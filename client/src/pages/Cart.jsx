import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft, Tag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartTotal,
    shippingCost,
    couponCode,
    discountPercent,
    discountAmount,
    finalTotal,
    couponError,
    couponSuccess,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon
  } = useCart();

  const [promoInput, setPromoInput] = useState('');

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const success = applyCoupon(promoInput);
    if (success) setPromoInput('');
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4 space-y-6 font-sans">
        <div className="bg-slate-100 dark:bg-slate-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-slate-400 animate-bounce-subtle">
          <ShoppingBag size={24} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold tracking-tight">Your Cart is Empty</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            Looks like you haven't added any premium styles to your wardrobe yet. Explore our fresh collections today.
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 bg-accent-600 hover:bg-accent-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          Explore Collection <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans space-y-8 animate-fade-in">
      <div>
        <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">SmartStyle Bags</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">Shopping Cart</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* LEFT COLUMN: Cart Items list */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="flex justify-between items-center pb-2 border-b border-slate-200/50 dark:border-slate-800/40 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <span>Item Details</span>
            <button
              onClick={clearCart}
              className="hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <Trash2 size={10} /> Clear Cart
            </button>
          </div>

          <div className="space-y-4">
            {cart.items.map((item) => (
              <div
                key={item._id}
                className="flex flex-col sm:flex-row gap-4 p-4 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/30 hover:border-slate-350 shadow-premium animate-fade-in"
              >
                {/* Item Thumbnail */}
                <Link
                  to={`/product/${item.product?._id}`}
                  className="w-full sm:w-20 aspect-[3/4] sm:aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900 shrink-0 border border-slate-200/20"
                >
                  <img
                    src={item.product?.images[0]}
                    alt={item.product?.name}
                    className="w-full h-full object-cover object-center"
                  />
                </Link>

                {/* Text descriptors */}
                <div className="flex-1 flex flex-col justify-between min-w-0 py-1">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-4">
                      <Link
                        to={`/product/${item.product?._id}`}
                        className="font-semibold text-sm hover:text-accent-500 dark:hover:text-accent-400 transition-colors truncate"
                      >
                        {item.product?.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(item._id)}
                        className="text-slate-400 hover:text-red-500 transition-colors shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                      {item.product?.category}
                    </span>
                  </div>

                  {/* Choosen properties and counter */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/20 dark:border-slate-800/10 mt-2">
                    <div className="flex flex-wrap gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <span className="bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200/30">
                        Size: <span className="text-slate-800 dark:text-white font-extrabold ml-0.5">{item.size}</span>
                      </span>
                      <span className="bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200/30 flex items-center gap-1.5">
                        Color:{' '}
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-700 inline-block"
                          style={{ backgroundColor: item.color?.code }}
                        />{' '}
                        <span className="text-slate-800 dark:text-white font-extrabold">{item.color?.name}</span>
                      </span>
                    </div>

                    {/* Counter & Price */}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-100 dark:bg-slate-900 px-1 py-0.5">
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="p-0.5 px-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold px-2">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="p-0.5 px-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-extrabold">
                        ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Continue Shopping button */}
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-500 hover:text-accent-600 transition-colors uppercase tracking-wider pt-2"
          >
            <ArrowLeft size={12} /> Continue Shopping
          </Link>
        </div>

        {/* RIGHT COLUMN: Calculations summary & Promos */}
        <div className="space-y-6">
          
          {/* Coupon input */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5">
              <Tag size={16} className="text-accent-500" /> Apply Promo Code
            </h3>

            {couponSuccess && <p className="text-xs text-green-500 font-bold">{couponSuccess}</p>}
            {couponError && <p className="text-xs text-red-500 font-bold">{couponError}</p>}

            {couponCode ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-accent-500/10 dark:bg-accent-500/5 border border-accent-500/30 text-accent-500 text-xs font-bold">
                <span>{couponCode} ({discountPercent}% OFF)</span>
                <button
                  onClick={removeCoupon}
                  className="p-0.5 rounded-full hover:bg-accent-500/20 text-accent-600"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. STYLE20, SUMMER30"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500 w-full uppercase"
                />
                <button
                  type="submit"
                  className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs uppercase tracking-wider px-4 rounded-xl shadow transition-colors"
                >
                  Apply
                </button>
              </form>
            )}
          </div>

          {/* Pricing Math card */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4 font-sans text-xs">
            <h3 className="font-extrabold text-sm uppercase tracking-wide pb-3 border-b border-slate-200/50 dark:border-slate-800/40">
              Order Summary
            </h3>

            <div className="space-y-2.5">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800 dark:text-white">${cartTotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Shipping Fees</span>
                <span className="font-semibold text-slate-800 dark:text-white">
                  {shippingCost === 0 ? (
                    <span className="text-green-500 font-extrabold uppercase">Free</span>
                  ) : (
                    `$${shippingCost.toFixed(2)}`
                  )}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-green-500 font-bold">
                  <span>Coupon Discount ({discountPercent}%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="border-t border-slate-200/50 dark:border-slate-800/45 pt-3 flex justify-between font-black text-sm text-slate-900 dark:text-white">
                <span>Grand Total</span>
                <span className="text-base text-accent-500 dark:text-accent-400">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full flex items-center justify-center gap-2 bg-accent-600 hover:bg-accent-700 text-white rounded-xl py-3.5 font-bold text-xs uppercase tracking-wider shadow-lg transition-all hover:scale-[1.02] active:scale-95 pt-4"
            >
              Proceed to Checkout <ArrowRight size={14} />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Cart;
