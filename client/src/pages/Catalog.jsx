import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpDown, RefreshCw, X, Search } from 'lucide-react';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { CatalogSkeleton } from '../components/SkeletonLoader';

const Catalog = ({ onAddToCompare, comparedItems }) => {
  const location = useLocation();

  // Core Filter states
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [ratingMin, setRatingMin] = useState('');
  const [sort, setSort] = useState('new-arrivals');
  
  const [isFilterOpenMobile, setIsFilterOpenMobile] = useState(false);

  // Sync state filters with URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    
    const categoryParam = params.get('category') || 'All';
    const searchParam = params.get('search') || '';
    
    setCategory(categoryParam);
    setSearch(searchParam);
  }, [location]);

  // Fetch products from backend whenever filters/sort parameters modify
  const fetchFilteredProducts = async () => {
    try {
      setLoading(true);
      let endpoint = `/products?sort=${sort}`;
      
      if (category && category !== 'All') {
        endpoint += `&category=${category}`;
      }
      if (search) {
        endpoint += `&search=${encodeURIComponent(search)}`;
      }
      if (priceMin) {
        endpoint += `&priceMin=${priceMin}`;
      }
      if (priceMax) {
        endpoint += `&priceMax=${priceMax}`;
      }
      if (ratingMin) {
        endpoint += `&ratingMin=${ratingMin}`;
      }

      const res = await API.get(endpoint);
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error('Error fetching filtered products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredProducts();
  }, [category, search, priceMin, priceMax, ratingMin, sort]);

  const handleResetFilters = () => {
    setCategory('All');
    setSearch('');
    setPriceMin('');
    setPriceMax('');
    setRatingMin('');
    setSort('new-arrivals');
    window.history.replaceState({}, '', '/catalog');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      
      {/* Header Summary info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
        <div>
          <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">
            SmartStyle Closet
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
            Fashion Catalog
          </h2>
          {search && (
            <p className="text-xs text-slate-400 mt-1">
              Search results for: <span className="text-accent-500 font-bold">"{search}"</span>
            </p>
          )}
        </div>

        {/* Sort Controls & Mobile filter trigger */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsFilterOpenMobile(true)}
            className="flex md:hidden items-center justify-center gap-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 font-bold text-xs flex-1"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>

          {/* Sort selection dropdown */}
          <div className="relative flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs w-full md:w-48">
            <ArrowUpDown size={14} className="text-slate-400 mr-2 shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-xs outline-none w-full cursor-pointer text-slate-700 dark:text-slate-200 font-semibold"
            >
              <option value="new-arrivals" className="dark:bg-slate-950">New Arrivals</option>
              <option value="popularity" className="dark:bg-slate-950">Popularity</option>
              <option value="price-low-high" className="dark:bg-slate-950">Price: Low to High</option>
              <option value="price-high-low" className="dark:bg-slate-950">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main split grid layout */}
      <div className="flex gap-8">
        
        {/* FILTERS PANEL (Desktop sidebar) */}
        <aside className="hidden md:block w-64 shrink-0 space-y-6">
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 space-y-6 shadow-premium">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm uppercase tracking-wide">Filters</h3>
              <button
                onClick={handleResetFilters}
                className="text-[10px] text-slate-400 hover:text-accent-500 font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
              >
                <RefreshCw size={10} /> Clear
              </button>
            </div>

            {/* Categories filters */}
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                Category
              </label>
              <div className="flex flex-col gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-350">
                {['All', 'Men', 'Women', 'Accessories', 'Footwear'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setCategory(cat);
                      const params = new URLSearchParams(location.search);
                      if (cat === 'All') params.delete('category');
                      else params.set('category', cat);
                      window.history.replaceState({}, '', `/catalog?${params.toString()}`);
                    }}
                    className={`text-left px-3 py-2 rounded-xl transition-all ${
                      category === cat
                        ? 'bg-accent-600 text-white font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`}
                  >
                    {cat === 'All' ? 'Shop All' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price limits filter */}
            <div className="space-y-3">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                Price Limits ($)
              </label>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  className="bg-slate-100 dark:bg-slate-900 text-xs pl-3 py-2 rounded-xl border border-slate-200/50 dark:border-slate-800/40 outline-none w-full"
                />
                <span className="text-slate-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  className="bg-slate-100 dark:bg-slate-900 text-xs pl-3 py-2 rounded-xl border border-slate-200/50 dark:border-slate-800/40 outline-none w-full"
                />
              </div>
            </div>

            {/* Customer Rating filters */}
            <div className="space-y-2">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                Customer Rating
              </label>
              <div className="flex flex-col gap-1 text-xs">
                {[4, 3, 2].map((num) => (
                  <button
                    key={num}
                    onClick={() => setRatingMin(ratingMin === String(num) ? '' : String(num))}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-left transition-all ${
                      ratingMin === String(num)
                        ? 'bg-amber-500/10 dark:bg-amber-500/5 text-amber-500 font-bold border border-amber-500/30'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`}
                  >
                    ★ {num}.0 & Above
                  </button>
                ))}
              </div>
            </div>

          </div>
        </aside>

        {/* PRODUCTS GRID AREA */}
        <main className="flex-1 space-y-6">
          {loading ? (
            <CatalogSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-16 text-center space-y-4 max-w-lg mx-auto">
              <Search size={32} className="mx-auto text-slate-400 animate-bounce-subtle" />
              <h3 className="font-extrabold text-base uppercase tracking-wider">No Products Found</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                We couldn't locate any products matching your active filters. Try clearing your search parameters, widening your price slider, or selecting another category.
              </p>
              <button
                onClick={handleResetFilters}
                className="bg-accent-600 hover:bg-accent-700 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {products.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={prod}
                  onCompareClick={onAddToCompare}
                  isCompared={comparedItems.some((c) => c._id === prod._id)}
                />
              ))}
            </div>
          )}
        </main>

      </div>

      {/* MOBILE FILTERS SLIDING MODAL DRAWER */}
      {isFilterOpenMobile && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden animate-fade-in bg-slate-950/40 backdrop-blur-sm">
          <div className="w-80 h-full bg-white dark:bg-slate-950 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-slide-left">
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Filters</h3>
                <button
                  onClick={() => setIsFilterOpenMobile(false)}
                  className="p-1 rounded-full bg-slate-100 dark:bg-slate-900"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Mobile Category */}
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Category</label>
                <div className="flex flex-col gap-1 text-xs">
                  {['All', 'Men', 'Women', 'Accessories', 'Footwear'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`text-left px-3 py-2 rounded-xl ${category === cat ? 'bg-accent-600 text-white font-bold' : ''}`}
                    >
                      {cat === 'All' ? 'Shop All' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Prices */}
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Price Limits</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    className="bg-slate-100 dark:bg-slate-900 text-xs pl-3 py-2 rounded-xl w-full"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    className="bg-slate-100 dark:bg-slate-900 text-xs pl-3 py-2 rounded-xl w-full"
                  />
                </div>
              </div>

              {/* Mobile Ratings */}
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Rating</label>
                <div className="flex flex-col gap-1 text-xs">
                  {[4, 3, 2].map((num) => (
                    <button
                      key={num}
                      onClick={() => setRatingMin(ratingMin === String(num) ? '' : String(num))}
                      className={`text-left px-3 py-2 rounded-xl ${ratingMin === String(num) ? 'bg-amber-500/10 text-amber-500 font-bold' : ''}`}
                    >
                      ★ {num}.0 & Above
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                onClick={handleResetFilters}
                className="w-full bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-xs py-2.5 rounded-xl uppercase tracking-wider"
              >
                Reset All
              </button>
              <button
                onClick={() => setIsFilterOpenMobile(false)}
                className="w-full bg-accent-600 text-white font-bold text-xs py-2.5 rounded-xl uppercase tracking-wider shadow-lg"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Catalog;
