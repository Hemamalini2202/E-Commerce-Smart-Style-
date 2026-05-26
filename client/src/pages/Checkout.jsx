import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard, Truck, ShoppingBag, ShieldCheck, ArrowRight,
  CheckCircle2, Sparkles, AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import API from '../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, finalTotal, clearCart, fetchCart, shippingCost, cartTotal, discountAmount, discountPercent, couponCode } = useCart();

  // Address states
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('USA');

  // Payment select
  const [paymentMethod, setPaymentMethod] = useState('Card Payment');

  // Card input states
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');

  // Submit / Animation states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [error, setError] = useState('');

  // Pre-load user address on mount if they have it saved in AuthContext
  useEffect(() => {
    if (user && user.address) {
      setStreet(user.address.street || '');
      setCity(user.address.city || '');
      setState(user.address.state || '');
      setZipCode(user.address.zipCode || '');
      setCountry(user.address.country || 'USA');
    }
  }, [user]);

  // Format 16 digit card spacing automatically
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted.slice(0, 19));
  };

  // Format MM/YY spacing automatically
  const handleExpiryChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/gi, '');
    let formatted = value;
    if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
    }
    setCardExpiry(formatted.slice(0, 5));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!street || !city || !state || !zipCode) {
      setError('Please fill in all shipping address fields');
      return;
    }

    if (paymentMethod === 'Card Payment') {
      if (!cardName || cardNumber.length < 19 || cardExpiry.length < 5 || cardCVV.length < 3) {
        setError('Please enter complete and valid credit card details');
        return;
      }
    }

    try {
      setLoading(true);
      
      const orderItems = cart.items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        image: item.product.images[0],
        size: item.size,
        color: item.color,
        category: item.product.category
      }));

      const shippingAddress = { street, city, state, zipCode, country };

      // Make API call to place order
      const res = await API.post('/orders', {
        items: orderItems,
        shippingAddress,
        paymentMethod,
        totalAmount: finalTotal
      });

      if (res.data.success) {
        setPlacedOrder(res.data.order);
        setSuccess(true);
        // Clear local context states
        await clearCart();
        await fetchCart();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // Redirection guard if cart gets emptied
  if (!success && (!cart || !cart.items || cart.items.length === 0)) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4 space-y-4">
        <AlertCircle size={28} className="mx-auto text-slate-400" />
        <h2 className="text-xl font-bold uppercase">No checkout items</h2>
        <button onClick={() => navigate('/catalog')} className="bg-accent-600 px-6 py-2 text-white rounded-full text-xs">
          Browse Shop
        </button>
      </div>
    );
  }

  // SUCCESS ANIMATION SCREEN
  if (success && placedOrder) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50/50 dark:bg-slate-950/20 font-sans">
        <div className="w-full max-w-lg glass-panel rounded-3xl p-10 border border-slate-200/50 dark:border-slate-800/80 shadow-2xl text-center space-y-6 animate-fade-in">
          
          <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto border-2 border-green-500/20 animate-pulse-subtle">
            <CheckCircle2 size={38} className="animate-fade-in" />
          </div>

          <div className="space-y-2">
            <span className="bg-green-500/10 text-green-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider w-fit mx-auto flex items-center gap-1">
              <Sparkles size={10} /> Purchase Confirmed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Order Placed Successfully!</h2>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Thank you for shopping at SmartStyle! We have received your order and are prepping it for shipment.
            </p>
          </div>

          {/* Serial code details */}
          <div className="p-4 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Order Serial:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{placedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Total Debited:</span>
              <span className="font-extrabold text-accent-500">${placedOrder.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Payment Type:</span>
              <span className="font-extrabold text-slate-800 dark:text-white">{placedOrder.paymentMethod}</span>
            </div>
          </div>

          {/* Action buttons redirects */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate(`/order-tracking/${placedOrder._id}`)}
              className="w-full flex items-center justify-center gap-2 bg-accent-600 hover:bg-accent-700 text-white rounded-xl py-3.5 font-bold text-xs uppercase tracking-wider shadow shadow-accent-500/20 transition-all hover:scale-[1.02] active:scale-95"
            >
              Track Delivery Progress <ArrowRight size={14} />
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-slate-150 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-white rounded-xl py-3.5 font-bold text-xs uppercase tracking-wider border border-slate-200 dark:border-slate-800 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans space-y-8 animate-fade-in">
      <div>
        <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">SmartStyle Checkout</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">Checkout Securely</h2>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Main split grid */}
      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* LEFT COLUMN: Shipping & Payments panels */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Shipping addresses panel */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5">
              <Truck size={18} className="text-accent-500" /> Shipping Details
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 456 Fashion Avenue"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">City</label>
                  <input
                    type="text"
                    required
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">State / Province</label>
                  <input
                    type="text"
                    required
                    placeholder="NY"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Zip / Postal Code</label>
                  <input
                    type="text"
                    required
                    placeholder="10018"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-accent-500 cursor-pointer"
                  >
                    <option value="USA">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="UK">United Kingdom</option>
                    <option value="Australia">Australia</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Payment panels */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4">
            <h3 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5">
              <CreditCard size={18} className="text-accent-500" /> Payment Selection
            </h3>

            {/* Select method */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('Card Payment')}
                className={`flex flex-col items-center justify-center p-4 border rounded-2xl transition-all ${
                  paymentMethod === 'Card Payment'
                    ? 'border-accent-500 bg-accent-500/5 text-accent-600 font-bold scale-[1.01]'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 text-slate-400'
                }`}
              >
                <CreditCard size={20} className="mb-2" />
                <span className="text-xs">Credit Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`flex flex-col items-center justify-center p-4 border rounded-2xl transition-all ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-accent-500 bg-accent-500/5 text-accent-600 font-bold scale-[1.01]'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 text-slate-400'
                }`}
              >
                <Truck size={20} className="mb-2" />
                <span className="text-xs">Cash on Delivery</span>
              </button>
            </div>

            {/* REACTIVE VIRTUAL CREDIT CARD VISUALIZER */}
            {paymentMethod === 'Card Payment' && (
              <div className="space-y-6 pt-4 border-t border-slate-200/20 dark:border-slate-800/20">
                {/* Virtual Card Rendering */}
                <div className="relative w-full max-w-sm mx-auto aspect-[1.586/1] bg-gradient-to-tr from-slate-900 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden border border-white/10 animate-fade-in">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(168,85,247,0.25),transparent_60%)] pointer-events-none" />
                  
                  {/* Top: chip logo */}
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-7 rounded bg-amber-400/80 opacity-80" />
                    <span className="font-sans font-black italic text-lg opacity-70">SmartStyle</span>
                  </div>

                  {/* Mid: card number */}
                  <div className="font-sans font-medium text-lg tracking-widest text-center py-2 min-h-[36px]">
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>

                  {/* Bottom: Name & Exp */}
                  <div className="flex justify-between items-end text-[10px] font-sans uppercase tracking-wider">
                    <div>
                      <p className="opacity-45 text-[8px] mb-0.5">Card Holder</p>
                      <p className="font-bold truncate max-w-[180px]">{cardName || 'YOUR FULL NAME'}</p>
                    </div>
                    <div>
                      <p className="opacity-45 text-[8px] mb-0.5">Expires</p>
                      <p className="font-bold">{cardExpiry || 'MM/YY'}</p>
                    </div>
                    <div>
                      <p className="opacity-45 text-[8px] mb-0.5">CVV</p>
                      <p className="font-bold">{cardCVV || '•••'}</p>
                    </div>
                  </div>
                </div>

                {/* Card input forms */}
                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cardholder Name</label>
                    <input
                      type="text"
                      required={paymentMethod === 'Card Payment'}
                      placeholder="e.g. John Doe"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500 uppercase"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Card Number</label>
                    <input
                      type="text"
                      required={paymentMethod === 'Card Payment'}
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expiration Date</label>
                      <input
                        type="text"
                        required={paymentMethod === 'Card Payment'}
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CVV Code</label>
                      <input
                        type="password"
                        required={paymentMethod === 'Card Payment'}
                        placeholder="•••"
                        value={cardCVV}
                        onChange={(e) => setCardCVV(e.target.value.replace(/[^0-9]/gi, '').slice(0, 3))}
                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-accent-500"
                      />
                    </div>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>

        {/* RIGHT COLUMN: Frozen summaries */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4 font-sans text-xs">
            <h3 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5 pb-3 border-b border-slate-200/50 dark:border-slate-800/40">
              <ShoppingBag size={18} className="text-accent-500" /> Order Summary
            </h3>

            {/* Items list */}
            <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item._id} className="flex gap-3 items-center">
                  <img
                    src={item.product?.images[0]}
                    alt={item.product?.name}
                    className="w-10 h-10 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{item.product?.name}</p>
                    <p className="text-[10px] text-slate-400">Qty: {item.quantity} | {item.size} | {item.color?.name}</p>
                  </div>
                  <span className="font-extrabold shrink-0">
                    ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations math breakdown */}
            <div className="space-y-2 border-t border-slate-200/50 dark:border-slate-800/40 pt-4">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Shipping Fees</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-green-500 font-extrabold uppercase">Free</span>
                  ) : (
                    `$${shippingCost.toFixed(2)}`
                  )}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-green-500 font-bold">
                  <span>Coupon ({couponCode} {discountPercent}%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="border-t border-slate-200/50 dark:border-slate-800/45 pt-3 flex justify-between font-black text-sm text-slate-900 dark:text-white">
                <span>Grand Total</span>
                <span className="text-base text-accent-500 dark:text-accent-400">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout secure submit button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-accent-600 hover:bg-accent-700 text-white rounded-xl py-3.5 font-bold text-xs uppercase tracking-wider shadow-lg disabled:opacity-55 transition-all hover:scale-[1.02] active:scale-95"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Confirm Order & Place (${finalTotal.toFixed(2)}) <ShieldCheck size={14} />
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </form>

    </div>
  );
};

export default Checkout;
