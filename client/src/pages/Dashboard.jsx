import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Truck, Heart, MapPin, ShieldCheck, Mail, ArrowRight,
  Sparkles, Save, Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import ProductCard from '../components/ProductCard';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, wishlist, updateProfile } = useAuth();
  
  // Tab states
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'profile' | 'wishlist'

  // Profile update states
  const [name, setName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('USA');

  // Password reset states
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Order history state
  const [myOrders, setMyOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saveError, setSaveError] = useState('');

  // Sync state values with active user records on mount
  useEffect(() => {
    if (user) {
      setName(user.name);
      if (user.address) {
        setStreet(user.address.street || '');
        setCity(user.address.city || '');
        setState(user.address.state || '');
        setZipCode(user.address.zipCode || '');
        setCountry(user.address.country || 'USA');
      }
    }
  }, [user]);

  // Fetch personal orders
  const fetchMyOrders = async () => {
    try {
      setOrdersLoading(true);
      const res = await API.get('/orders/my-orders');
      if (res.data.success) {
        setMyOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error loading user orders:', err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyOrders();
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    if (password && password !== confirmPassword) {
      setSaveError('Passwords do not match');
      return;
    }

    const payload = {
      name,
      address: { street, city, state, zipCode, country }
    };

    if (password) {
      payload.password = password;
    }

    const res = await updateProfile(payload);
    if (res.success) {
      setSaveSuccess('Profile and Address records updated successfully!');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => setSaveSuccess(''), 4000);
    } else {
      setSaveError(res.message || 'Failed to update details');
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4 space-y-4">
        <User size={28} className="mx-auto text-slate-400" />
        <h2 className="text-xl font-bold uppercase">Access Denied</h2>
        <p className="text-xs text-slate-400">Please sign in to access your personal dashboard.</p>
        <button onClick={() => navigate('/login')} className="bg-accent-600 px-6 py-2.5 text-white rounded-full text-xs">
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans space-y-8 animate-fade-in">
      
      {/* Header welcome banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border border-slate-800 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(168,85,247,0.1),transparent_60%)] pointer-events-none" />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-accent-300 border border-white/10 text-xl font-sans font-black">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="bg-white/10 text-accent-300 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 w-fit mb-1">
              <Sparkles size={8} /> Style Enthusiast
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Hello, {user.name}</h2>
            <p className="text-[10px] text-slate-300 mt-0.5">{user.email} | Joined SmartStyle</p>
          </div>
        </div>
      </div>

      {/* Tabs navigation toggler */}
      <div className="flex border-b border-slate-200 dark:border-slate-800/80 text-xs font-bold uppercase tracking-wider text-slate-400 gap-1 sm:gap-4 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-1.5 px-4 py-2 border-b-2 transition-all ${
            activeTab === 'orders'
              ? 'border-accent-500 text-slate-900 dark:text-white font-extrabold'
              : 'border-transparent hover:text-slate-700'
          }`}
        >
          <Truck size={14} /> My Orders ({myOrders.length})
        </button>

        <button
          onClick={() => setActiveTab('wishlist')}
          className={`flex items-center gap-1.5 px-4 py-2 border-b-2 transition-all ${
            activeTab === 'wishlist'
              ? 'border-accent-500 text-slate-900 dark:text-white font-extrabold'
              : 'border-transparent hover:text-slate-700'
          }`}
        >
          <Heart size={14} /> My Wishlist ({wishlist.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-1.5 px-4 py-2 border-b-2 transition-all ${
            activeTab === 'profile'
              ? 'border-accent-500 text-slate-900 dark:text-white font-extrabold'
              : 'border-transparent hover:text-slate-700'
          }`}
        >
          <MapPin size={14} /> Shipping & Profile
        </button>
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="animate-fade-in text-sm leading-relaxed">
        
        {/* TAB 1: ORDER HISTORY LOG */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {ordersLoading ? (
              <div className="text-center py-20 text-slate-400">
                <span className="w-8 h-8 border-3 border-accent-600 border-t-transparent rounded-full animate-spin inline-block" />
              </div>
            ) : myOrders.length === 0 ? (
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-16 text-center space-y-4 max-w-lg mx-auto">
                <Calendar size={28} className="mx-auto text-slate-400 animate-pulse-subtle" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">No Orders Placed</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  You haven't checked out any apparel yet! Check our premium fashion catalog for hot items today.
                </p>
                <Link
                  to="/catalog"
                  className="bg-accent-600 hover:bg-accent-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow inline-block"
                >
                  Browse Store
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myOrders.map((ord) => (
                  <div
                    key={ord._id}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 shadow-premium flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:border-slate-350 transition-all duration-300"
                  >
                    {/* Details details */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span
                          className={`inline-block font-sans font-bold text-[8px] px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                            ord.orderStatus === 'Delivered'
                              ? 'bg-green-500/10 border-green-500/30 text-green-500'
                              : ord.orderStatus === 'Cancelled'
                              ? 'bg-red-500/10 border-red-500/30 text-red-500'
                              : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-500 animate-pulse-subtle'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                        <h4 className="font-extrabold text-sm">Order #{ord.orderNumber}</h4>
                        <p className="text-[10px] text-slate-400">
                          Placed on:{' '}
                          {new Date(ord.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </p>
                      </div>

                      {/* Items thumbnails inline */}
                      <div className="flex gap-2">
                        {ord.items.map((it, i) => (
                          <img
                            key={i}
                            src={it.image}
                            alt={it.name}
                            className="w-8 h-8 object-cover rounded-lg border border-slate-200/20"
                            title={`${it.name} (x${it.quantity})`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Pricing total & dynamic tracking link */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-slate-200/30 dark:border-slate-850/20 pt-4 md:pt-0">
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:text-right">Grand Total</p>
                        <p className="text-base font-extrabold text-accent-500">${ord.totalAmount.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => navigate(`/order-tracking/${ord._id}`)}
                        className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-full flex items-center gap-1.5 transition-transform hover:scale-105 active:scale-95"
                      >
                        Track Package <ArrowRight size={12} />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WISHLIST MANAGER */}
        {activeTab === 'wishlist' && (
          <div className="space-y-4 animate-fade-in">
            {wishlist.length === 0 ? (
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-16 text-center space-y-4 max-w-lg mx-auto">
                <Heart size={28} className="mx-auto text-slate-400" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Wishlist Empty</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  You haven't bookmarked any premium garments yet. Browse the catalog and tap the heart icon to save.
                </p>
                <Link
                  to="/catalog"
                  className="bg-accent-600 hover:bg-accent-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow inline-block"
                >
                  Find Items
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {wishlist.map((prod) => (
                  <ProductCard key={prod._id} product={prod} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SHIPPING ADDRESS & CREDENTIAL FORM */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleUpdateProfile}
            className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 sm:p-8 shadow-premium space-y-6 max-w-2xl mx-auto"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200/50 dark:border-slate-850/40">
              <h3 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5">
                <Save size={16} className="text-accent-500" /> Account & Shipping Setup
              </h3>
            </div>

            {saveSuccess && <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 text-xs px-4 py-2.5 rounded-xl">{saveSuccess}</div>}
            {saveError && <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs px-4 py-2.5 rounded-xl">{saveError}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 text-xs">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                <div className="relative flex items-center">
                  <User size={14} className="absolute left-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-accent-500"
                  />
                </div>
              </div>
              <div className="space-y-1.5 text-xs">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address (Read-Only)</label>
                <div className="relative flex items-center">
                  <Mail size={14} className="absolute left-3 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full bg-slate-200/50 dark:bg-slate-900/50 text-slate-400 border border-slate-200/40 dark:border-slate-800/40 rounded-xl pl-9 pr-4 py-2 text-xs cursor-not-allowed outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Address fields */}
            <div className="space-y-4 pt-4 border-t border-slate-200/20 dark:border-slate-850/15">
              <h4 className="font-extrabold text-[10px] uppercase text-slate-400 tracking-wider">Default Delivery Address</h4>

              <div className="space-y-1.5 text-xs">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Street Address</label>
                <input
                  type="text"
                  placeholder="e.g. 456 Fashion Avenue"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">City</label>
                  <input
                    type="text"
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">State</label>
                  <input
                    type="text"
                    placeholder="NY"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Zip Code</label>
                  <input
                    type="text"
                    placeholder="10018"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Password edit */}
            <div className="space-y-4 pt-4 border-t border-slate-200/20 dark:border-slate-850/15">
              <h4 className="font-extrabold text-[10px] uppercase text-slate-400 tracking-wider">Change Password (Optional)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="bg-accent-600 hover:bg-accent-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center gap-1.5"
              >
                Save Records <Save size={14} />
              </button>
            </div>

          </form>
        )}

      </div>

    </div>
  );
};

export default Dashboard;
