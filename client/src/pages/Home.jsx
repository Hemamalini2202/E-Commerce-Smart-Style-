import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Heart, Flame } from 'lucide-react';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { CatalogSkeleton } from '../components/SkeletonLoader';

const Home = ({ onAddToCompare, comparedItems }) => {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        // Fetch trending products (standard query filters)
        const trendingRes = await API.get('/products?sort=popularity');
        if (trendingRes.data.success) {
          setTrending(trendingRes.data.products.slice(0, 4));
        }

        // Fetch AI recommendations
        const aiRes = await API.get('/products/recommendations/featured');
        if (aiRes.data.success) {
          setAiRecommendations(aiRes.data.recommendations.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching home data:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const categories = [
    {
      name: "Women's Fashion",
      desc: "Mulberry silk slip dresses, floral midis, and elegant flax linen cuts.",
      image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=800&auto=format&fit=crop",
      query: "Women"
    },
    {
      name: "Men's Apparel",
      desc: "Camel hair trench coats, raw Japanese denim jackets, and oversized hoodies.",
      image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
      query: "Men"
    },
    {
      name: "Premium Footwear",
      desc: "Artisan leather Chelsea boots and retro low-top canvas sneakers.",
      image: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=800&auto=format&fit=crop",
      query: "Footwear"
    },
    {
      name: "Curated Accessories",
      desc: "18k gold tube hoop clusters and vegetable-tanned oil messenger bags.",
      image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop",
      query: "Accessories"
    }
  ];

  return (
    <div className="space-y-16 pb-16 font-sans">
      
      {/* 1. HERO BANNER SECTION */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white rounded-3xl py-24 px-8 sm:px-12 md:px-20 mx-4 sm:mx-6 lg:mx-8 shadow-2xl animate-fade-in border border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(168,85,247,0.15),transparent_60%)] pointer-events-none" />
        <div className="relative max-w-2xl space-y-6 z-10">
          <span className="bg-white/10 text-accent-300 border border-white/10 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wider w-fit">
            <Sparkles size={10} /> AI-Powered Wardrobes
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            Style Simplified. <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent-400 to-indigo-400">
              AI Recommendation.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Welcome to SmartStyle. Discover our line of custom-made transitional coats, mulberry silk slips, raw denim, and footwear. Experience styling recommendations generated dynamically from your tags.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              to="/catalog"
              className="bg-accent-600 hover:bg-accent-700 text-white font-bold px-6 py-3 rounded-full flex items-center gap-2 shadow-lg transition-transform hover:scale-105 text-xs uppercase tracking-wider"
            >
              Explore Collection <ArrowRight size={14} />
            </Link>
            <button
              onClick={() => {
                const chatbotToggle = document.querySelector('.fixed.bottom-6.right-6 button');
                if (chatbotToggle) chatbotToggle.click();
              }}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-6 py-3 rounded-full flex items-center gap-2 transition-colors text-xs uppercase tracking-wider"
            >
              Chat with Stylist
            </button>
          </div>
        </div>
      </div>

      {/* 2. PROMOTIONAL OFFERS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 flex items-center gap-4 shadow-premium hover:-translate-y-1 transition-transform">
            <div className="bg-accent-100 dark:bg-accent-950/40 text-accent-600 dark:text-accent-400 p-3.5 rounded-2xl">
              <Zap size={22} className="fill-current" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm uppercase tracking-wide">30% Grand Opening</h4>
              <p className="text-xs text-slate-400 mt-0.5">Apply coupon code <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-accent-500 font-bold">SUMMER30</code></p>
            </div>
          </div>

          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 flex items-center gap-4 shadow-premium hover:-translate-y-1 transition-transform">
            <div className="bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 p-3.5 rounded-2xl">
              <Flame size={22} className="fill-current" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm uppercase tracking-wide">Hot Summer Drops</h4>
              <p className="text-xs text-slate-400 mt-0.5">Use <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-accent-500 font-bold">STYLE20</code> for 20% off everything</p>
            </div>
          </div>

          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 flex items-center gap-4 shadow-premium hover:-translate-y-1 transition-transform">
            <div className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 p-3.5 rounded-2xl">
              <ShieldCheck size={22} className="fill-current" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm uppercase tracking-wide">Free Shipping WAIVER</h4>
              <p className="text-xs text-slate-400 mt-0.5">Automatically applied on orders above $150</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. CATEGORY SHOWCASE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">
            Curated Styles
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Browse Core Departments
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => (
            <div
              key={i}
              onClick={() => navigate(`/catalog?category=${cat.query}`)}
              className="group relative h-80 rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-800/40 shadow-premium cursor-pointer transition-all hover:shadow-2xl"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent flex flex-col justify-end p-6" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
                <h3 className="font-extrabold text-lg flex items-center gap-1.5">
                  {cat.name} <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </h3>
                <p className="text-[10px] text-slate-300 leading-relaxed line-clamp-2">{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. AI RECOMMENDED PRODUCTS SECTION */}
      <div className="bg-slate-100/50 dark:bg-slate-900/20 py-16 border-y border-slate-200/40 dark:border-slate-800/20 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest flex items-center gap-1.5">
                <Sparkles size={11} className="animate-spin-slow" /> Styled For You
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                AI Suggested Fits
              </h2>
              <p className="text-xs text-slate-400">
                Recommended from your style DNA: mapping material tags, fits, and matching styles.
              </p>
            </div>
            <Link
              to="/catalog"
              className="text-xs font-bold text-accent-500 hover:text-accent-600 flex items-center gap-1 transition-colors uppercase tracking-wider shrink-0"
            >
              Analyze Style DNA <ArrowRight size={12} />
            </Link>
          </div>

          {loading ? (
            <CatalogSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {aiRecommendations.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={prod}
                  onCompareClick={onAddToCompare}
                  isCompared={comparedItems.some((c) => c._id === prod._id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 5. TRENDING / POPULAR COLLECTIONS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">
              Hot Collection
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Best Sellers & Trending
            </h2>
          </div>
          <Link
            to="/catalog?sort=popularity"
            className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center gap-1 transition-colors uppercase tracking-wider"
          >
            View Trending <ArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <CatalogSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {trending.map((prod) => (
              <ProductCard
                key={prod._id}
                product={prod}
                onCompareClick={onAddToCompare}
                isCompared={comparedItems.some((c) => c._id === prod._id)}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Home;
