import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign, ShoppingBag, Users, AlertTriangle, Plus, Edit3, Trash2,
  CheckCircle, ArrowUpDown, ChevronRight, BarChart3, PackageOpen, LayoutGrid
} from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Tab state: 'analytics' | 'products' | 'orders' | 'users'
  const [activeTab, setActiveTab] = useState('analytics');

  // Analytics states
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Products CRUD states
  const [productsList, setProductsList] = useState([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // null means "Add Product"

  // Product form fields
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCategory, setProdCategory] = useState('Men');
  const [prodPrice, setProdPrice] = useState('');
  const [prodOriginalPrice, setProdOriginalPrice] = useState('');
  const [prodImages, setProdImages] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodSizes, setProdSizes] = useState([]);
  const [prodColors, setProdColors] = useState(''); // comma separated colorName:hexCode
  const [prodAiTags, setProdAiTags] = useState(''); // comma separated

  // Orders control states
  const [ordersList, setOrdersList] = useState([]);
  // Users lists states
  const [usersList, setUsersList] = useState([]);

  // Fetch full system statistics
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch analytics
      const analyticsRes = await API.get('/admin/analytics');
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.analytics);
      }

      // Fetch products list
      const productsRes = await API.get('/products');
      if (productsRes.data.success) {
        setProductsList(productsRes.data.products);
      }

      // Fetch all orders
      const ordersRes = await API.get('/orders');
      if (ordersRes.data.success) {
        setOrdersList(ordersRes.data.orders);
      }

      // Fetch users
      const usersRes = await API.get('/admin/users');
      if (usersRes.data.success) {
        setUsersList(usersRes.data.users);
      }

    } catch (err) {
      console.error('Failed fetching admin data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchDashboardData();
    }
  }, [user]);

  // Redirection guard
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4 space-y-4 font-sans">
        <AlertTriangle size={28} className="mx-auto text-red-500 animate-pulse" />
        <h2 className="text-xl font-bold uppercase">Restricted Area</h2>
        <p className="text-xs text-slate-400">Administrative clearance is required to view this screen.</p>
        <button onClick={() => navigate('/')} className="bg-slate-900 px-6 py-2.5 text-white rounded-full text-xs">
          Return Home
        </button>
      </div>
    );
  }

  // PRODUCT MODAL TRIGGERS
  const openProductModal = (product = null) => {
    if (product) {
      setSelectedProduct(product);
      setProdName(product.name);
      setProdDesc(product.description);
      setProdCategory(product.category);
      setProdPrice(product.price);
      setProdOriginalPrice(product.originalPrice);
      setProdImages(product.images.join(', '));
      setProdStock(product.stock);
      setProdSizes(product.sizes);
      
      const colorsString = product.colors.map(c => `${c.name}:${c.code}`).join(', ');
      setProdColors(colorsString);
      
      setProdAiTags(product.aiTags.join(', '));
    } else {
      setSelectedProduct(null);
      setProdName('');
      setProdDesc('');
      setProdCategory('Men');
      setProdPrice('');
      setProdOriginalPrice('');
      setProdImages('');
      setProdStock('');
      setProdSizes(['M', 'L', 'XL']);
      setProdColors('Classic Camel:#c5a059, Midnight Black:#1e293b');
      setProdAiTags('classic, formal, winter');
    }
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();

    // Parse image list
    const imagesArray = prodImages.split(',').map((img) => img.trim()).filter(Boolean);

    // Parse color nodes
    const colorsArray = prodColors.split(',').map((c) => {
      const parts = c.trim().split(':');
      if (parts.length === 2) {
        return { name: parts[0].trim(), code: parts[1].trim() };
      }
      return null;
    }).filter(Boolean);

    // Parse AI tags
    const tagsArray = prodAiTags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);

    const payload = {
      name: prodName,
      description: prodDesc,
      category: prodCategory,
      price: Number(prodPrice),
      originalPrice: Number(prodOriginalPrice || prodPrice),
      images: imagesArray.length > 0 ? imagesArray : ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop'],
      stock: Number(prodStock),
      sizes: prodSizes,
      colors: colorsArray,
      aiTags: tagsArray
    };

    try {
      if (selectedProduct) {
        // Edit item
        const res = await API.put(`/products/${selectedProduct._id}`, payload);
        if (res.data.success) {
          alert('Product details updated successfully!');
        }
      } else {
        // Add new item
        const res = await API.post('/products', payload);
        if (res.data.success) {
          alert('New product inserted successfully!');
        }
      }
      setIsProductModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error executing product write');
    }
  };

  const handleDeleteProduct = async (prodId) => {
    if (window.confirm('Are you sure you want to permanently delete this product?')) {
      try {
        const res = await API.delete(`/products/${prodId}`);
        if (res.data.success) {
          alert('Product removed.');
          fetchDashboardData();
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // ORDER ACTIONS
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await API.put(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        alert(`Order dispatch status set to: ${newStatus}`);
        fetchDashboardData();
      }
    } catch (err) {
      alert('Failed updating status: ' + err.message);
    }
  };

  // USER CONTROLS
  const handleToggleUserRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await API.put(`/admin/users/${userId}/role`, { role: nextRole });
      if (res.data.success) {
        alert(`User role changed to ${nextRole}`);
        fetchDashboardData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const res = await API.delete(`/admin/users/${userId}`);
        if (res.data.success) {
          alert('User deleted.');
          fetchDashboardData();
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Checkbox size helper
  const handleSizeCheckbox = (size) => {
    setProdSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  if (loading || !analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <span className="w-10 h-10 border-4 border-accent-600 border-t-transparent rounded-full animate-spin inline-block" />
        <p className="text-xs text-slate-400 mt-4">Loading operational database analytics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans space-y-8 animate-fade-in text-xs leading-relaxed">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
        <div>
          <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">SmartStyle HQ</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">Admin Executive Panel</h2>
        </div>

        {/* Tab triggers */}
        <div className="flex gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'analytics' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-250'}`}
          >
            Analytics
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'products' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-250'}`}
          >
            Inventory
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'orders' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-250'}`}
          >
            Orders
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'users' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-250'}`}
          >
            Users
          </button>
        </div>
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="space-y-8">
        
        {/* 1. ANALYTICS & CHARTS PANEL */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-fade-in">
            {/* Core Stats summaries cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-5 flex items-center justify-between shadow-premium">
                <div className="space-y-1">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Total Revenue</p>
                  <p className="text-2xl font-black">${analytics.totalSales.toFixed(2)}</p>
                </div>
                <div className="bg-green-500/10 text-green-500 p-3 rounded-2xl"><DollarSign size={20} /></div>
              </div>

              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-5 flex items-center justify-between shadow-premium">
                <div className="space-y-1">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Total Orders</p>
                  <p className="text-2xl font-black">{analytics.totalOrders}</p>
                </div>
                <div className="bg-indigo-500/10 text-indigo-500 p-3 rounded-2xl"><ShoppingBag size={20} /></div>
              </div>

              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-5 flex items-center justify-between shadow-premium">
                <div className="space-y-1">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Total Catalog</p>
                  <p className="text-2xl font-black">{analytics.totalProducts}</p>
                </div>
                <div className="bg-accent-500/10 text-accent-500 p-3 rounded-2xl"><LayoutGrid size={20} /></div>
              </div>

              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-5 flex items-center justify-between shadow-premium">
                <div className="space-y-1">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Registered Users</p>
                  <p className="text-2xl font-black">{analytics.totalUsers}</p>
                </div>
                <div className="bg-sky-500/10 text-sky-500 p-3 rounded-2xl"><Users size={20} /></div>
              </div>

            </div>

            {/* PURE SVG VISUALIZATION GRAPHS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Daily Sales revenue Line graph */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4">
                <h3 className="font-extrabold text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 size={16} className="text-accent-500" /> Daily Revenue (Last 7 Days)
                </h3>
                
                {/* SVG Area */}
                <div className="relative w-full h-64 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl p-4 overflow-hidden border border-slate-200/20 dark:border-slate-800/10 flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a855f7" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Grid lines */}
                    <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                    <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                    <line x1="0" y1="150" x2="500" y2="150" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                    {/* Dynamic coordinates logic */}
                    {(() => {
                      const maxVal = Math.max(...analytics.salesOverTime.map(d => d.revenue), 100);
                      const points = analytics.salesOverTime.map((d, i) => {
                        const x = 30 + (i * 70);
                        const y = 170 - ((d.revenue / maxVal) * 140);
                        return { x, y, label: d.label, val: d.revenue };
                      });

                      const pathStr = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                      const areaStr = `${pathStr} L ${points[points.length - 1].x} 170 L ${points[0].x} 170 Z`;

                      return (
                        <>
                          {/* Filled Area */}
                          <path d={areaStr} fill="url(#lineGrad)" />
                          {/* Top Line */}
                          <path d={pathStr} fill="none" stroke="#a855f7" strokeWidth="3.5" strokeLinecap="round" />
                          
                          {/* Dots & Labels */}
                          {points.map((p, i) => (
                            <g key={i} className="group">
                              <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#a855f7" strokeWidth="2.5" />
                              {/* Daily dollar details hover */}
                              <text x={p.x} y={p.y - 12} fill="#a855f7" fontSize="8" fontWeight="extrabold" textAnchor="middle">
                                ${p.val.toFixed(0)}
                              </text>
                              {/* Bottom labels */}
                              <text x={p.x} y="190" fill="#64748b" fontSize="8" fontWeight="bold" textAnchor="middle">
                                {p.label.split(',')[0]}
                              </text>
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </div>

              {/* Sales Category split bars graph */}
              <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4">
                <h3 className="font-extrabold text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 size={16} className="text-accent-500" /> Sales Revenue splits by Category
                </h3>

                {/* SVG Area */}
                <div className="relative w-full h-64 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl p-4 overflow-hidden border border-slate-200/20 dark:border-slate-800/10 flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                    {(() => {
                      const categoriesArr = Object.entries(analytics.categorySales);
                      const maxVal = Math.max(...categoriesArr.map(c => c[1]), 100);
                      
                      const points = categoriesArr.map((c, i) => {
                        const x = 50 + (i * 110);
                        const h = (c[1] / maxVal) * 130;
                        const y = 170 - h;
                        return { x, y, h, label: c[0], val: c[1] };
                      });

                      return (
                        <>
                          {points.map((p, i) => (
                            <g key={i}>
                              {/* Column bar */}
                              <rect
                                x={p.x}
                                y={p.y}
                                width="42"
                                height={p.h}
                                rx="8"
                                fill={i % 2 === 0 ? '#6366f1' : '#a855f7'}
                                className="transition-all hover:opacity-85"
                              />
                              {/* Price tag */}
                              <text x={p.x + 21} y={p.y - 10} fill="#64748b" fontSize="8" fontWeight="extrabold" textAnchor="middle">
                                ${p.val.toFixed(0)}
                              </text>
                              {/* Category labels */}
                              <text x={p.x + 21} y="190" fill="#64748b" fontSize="9" fontWeight="bold" textAnchor="middle">
                                {p.label}
                              </text>
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </div>

            </div>

            {/* Low inventory alert notification bars */}
            {analytics.lowStockAlerts.length > 0 && (
              <div className="glass-panel border border-red-200/30 dark:border-red-800/20 bg-red-500/5 rounded-3xl p-5 shadow-premium space-y-3">
                <h4 className="font-extrabold text-sm text-red-500 flex items-center gap-1.5">
                  <AlertTriangle size={16} /> Inventory Depletion Alarms
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {analytics.lowStockAlerts.map((prod) => (
                    <div
                      key={prod._id}
                      className="p-3 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{prod.name}</p>
                        <p className="text-[9px] text-slate-400">Category: {prod.category}</p>
                      </div>
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        {prod.stock} Left
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. PRODUCT CRUD PANEL */}
        {activeTab === 'products' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-sm uppercase tracking-wider">Garments Inventory ({productsList.length})</h3>
              <button
                onClick={() => openProductModal()}
                className="bg-accent-600 hover:bg-accent-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl shadow flex items-center gap-1 transition-transform hover:scale-105"
              >
                <Plus size={14} /> Add Product
              </button>
            </div>

            {/* Table list */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl shadow-premium overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/40 text-[9px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-950/20">
                    <th className="p-4">Image</th>
                    <th className="p-4">Product Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Cost ($)</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Ratings</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {productsList.map((prod) => (
                    <tr
                      key={prod._id}
                      className="border-b border-slate-200/30 dark:border-slate-800/20 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors"
                    >
                      <td className="p-4">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="w-10 h-10 object-cover rounded-lg border border-slate-200/20"
                        />
                      </td>
                      <td className="p-4 font-semibold text-slate-900 dark:text-white max-w-[200px] truncate">
                        {prod.name}
                      </td>
                      <td className="p-4 font-medium text-slate-500">{prod.category}</td>
                      <td className="p-4 font-bold text-slate-800 dark:text-slate-250">${prod.price.toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`font-bold ${prod.stock < 5 ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>
                          {prod.stock}
                        </span>
                      </td>
                      <td className="p-4">★ {prod.ratings.toFixed(1)}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openProductModal(prod)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-accent-500 transition-colors"
                            title="Edit"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. ORDER DISPATCH LOGS PANEL */}
        {activeTab === 'orders' && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="font-extrabold text-sm uppercase tracking-wider">Purchase Transactions Dispatcher ({ordersList.length})</h3>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl shadow-premium overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/40 text-[9px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-950/20">
                    <th className="p-4">Serial #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items count</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Dispatch Status</th>
                    <th className="p-4 text-center">Change Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.map((ord) => (
                    <tr
                      key={ord._id}
                      className="border-b border-slate-200/30 dark:border-slate-800/20 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors"
                    >
                      <td className="p-4 font-bold text-slate-900 dark:text-white">{ord.orderNumber}</td>
                      <td className="p-4">
                        <p className="font-semibold">{ord.user?.name || 'Deleted Account'}</p>
                        <p className="text-[10px] text-slate-400">{ord.user?.email || ''}</p>
                      </td>
                      <td className="p-4 font-medium">{ord.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                      <td className="p-4 font-bold text-accent-500">${ord.totalAmount.toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`inline-block font-sans font-bold text-[8px] px-2 py-0.5 rounded-full uppercase tracking-wider ${ord.paymentStatus === 'Completed' ? 'bg-green-500/10 border-green-500/30 text-green-500 border' : 'bg-red-500/10 border-red-500/30 text-red-500 border'}`}>
                          {ord.paymentStatus}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-block font-sans font-bold text-[8px] px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${ord.orderStatus === 'Delivered' ? 'bg-green-500/10 border-green-500/30 text-green-500' : ord.orderStatus === 'Cancelled' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-500'}`}>
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                          className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-xs outline-none cursor-pointer"
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. USERS CONTROL PANEL */}
        {activeTab === 'users' && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="font-extrabold text-sm uppercase tracking-wider">User Account Database ({usersList.length})</h3>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/30 rounded-3xl shadow-premium overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/40 text-[9px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-950/20">
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role Role</th>
                    <th className="p-4">Account Creation</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((client) => (
                    <tr
                      key={client._id}
                      className="border-b border-slate-200/30 dark:border-slate-800/20 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors"
                    >
                      <td className="p-4 font-bold text-slate-900 dark:text-white">{client.name}</td>
                      <td className="p-4 font-medium text-slate-500">{client.email}</td>
                      <td className="p-4">
                        <span className={`inline-block font-sans font-bold text-[8px] px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${client.role === 'admin' ? 'bg-accent-500/10 border-accent-500/30 text-accent-500' : 'bg-slate-500/10 border-slate-500/30 text-slate-500'}`}>
                          {client.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">
                        {new Date(client.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleToggleUserRole(client._id, client.role)}
                            className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-3 py-1 rounded-lg hover:bg-accent-600 hover:text-white transition-all"
                          >
                            Toggle Role
                          </button>
                          <button
                            onClick={() => handleDeleteUser(client._id)}
                            className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* POPUP MODAL: ADD/EDIT PRODUCT */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm px-4 animate-fade-in">
          <form
            onSubmit={handleProductSubmit}
            className="w-full max-w-lg bg-white dark:bg-slate-950 p-6 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto animate-slide-up"
          >
            {/* Modal header */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-extrabold text-sm uppercase tracking-wider">
                {selectedProduct ? `Modify ${selectedProduct.name}` : 'Insert New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1 rounded-full bg-slate-100 dark:bg-slate-900"
              >
                Cancel
              </button>
            </div>

            {/* Inputs list */}
            <div className="space-y-3.5 text-xs text-slate-800 dark:text-slate-200">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. V-Neck Silk Slip Dress"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Description Details</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Tell clients about the fit, fabrics, weave, style aesthetics..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3 py-2.5 text-xs focus:outline-none cursor-pointer"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Footwear">Footwear</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inventory Stock</label>
                  <input
                    type="number"
                    required
                    placeholder="15"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Retail Price ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="99.99"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Original Price ($) (for Discounts)</label>
                  <input
                    type="number"
                    required
                    placeholder="120.00"
                    value={prodOriginalPrice}
                    onChange={(e) => setProdOriginalPrice(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Image Asset URLs (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="https://unsplash.com/etc"
                  value={prodImages}
                  onChange={(e) => setProdImages(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Color Nodes (Format: name:hex, name:hex)</label>
                  <input
                    type="text"
                    placeholder="Ruby Wine:#991b1b, Ivory:#f8fafc"
                    value={prodColors}
                    onChange={(e) => setProdColors(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI tags (Comma-separated)</label>
                  <input
                    type="text"
                    placeholder="formal, classic, warm, alpaca"
                    value={prodAiTags}
                    onChange={(e) => setProdAiTags(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Sizes list checkboxes */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Size Matrix Options</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', '38', '39', '40', '41', '42', '43', '44'].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleSizeCheckbox(size)}
                      className={`px-3 py-1 rounded-lg border font-bold text-[10px] transition-all ${
                        prodSizes.includes(size)
                          ? 'bg-accent-600 border-accent-600 text-white font-extrabold shadow'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal submit footer */}
            <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 font-bold px-5 py-2.5 rounded-xl uppercase tracking-wider"
              >
                Close
              </button>
              <button
                type="submit"
                className="bg-accent-600 hover:bg-accent-700 text-white font-bold px-6 py-2.5 rounded-xl uppercase tracking-wider shadow shadow-accent-500/20"
              >
                Save Changes
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
