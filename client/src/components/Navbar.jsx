import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Menu, X, Search, Mic, ShoppingBag, Heart, User, Sun, Moon,
  LayoutDashboard, LogOut, ArrowRight, Sparkles, MicOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { cartItemsCount } = useCart();
  const { darkMode, toggleTheme } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  
  // Voice Search states
  const [isListening, setIsListening] = useState(false);
  const [voiceSupport, setVoiceSupport] = useState(true);

  // Sync search input with URL search params if on Catalog page
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search') || '';
    setSearchQuery(searchParam);
  }, [location]);

  // Check voice speech support on boot
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupport(false);
    }
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/catalog');
    }
    setIsMobileMenuOpen(false);
  };

  // Web Speech API Voice search activator
  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript;
      setSearchQuery(speechToText);
      navigate(`/catalog?search=${encodeURIComponent(speechToText)}`);
      setIsMobileMenuOpen(false);
    };

    recognition.start();
  };

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel shadow-premium border-b border-slate-200/50 dark:border-slate-800/30 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-1.5 shrink-0">
            <div className="bg-gradient-to-r from-accent-600 to-indigo-600 p-1.5 rounded-xl shadow-md flex items-center justify-center text-white">
              <Sparkles size={16} />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight font-sans text-slate-900 dark:text-white">
              Smart<span className="text-accent-500">Style</span>
            </h1>
          </Link>

          {/* Catalog Navigation links (Desktop) */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold">
            <Link to="/" className={`hover:text-accent-500 transition-colors ${location.pathname === '/' ? 'text-accent-500' : 'text-slate-600 dark:text-slate-300'}`}>
              Home
            </Link>
            <Link to="/catalog" className={`hover:text-accent-500 transition-colors ${location.pathname === '/catalog' && !location.search.includes('category') ? 'text-accent-500' : 'text-slate-600 dark:text-slate-300'}`}>
              Shop All
            </Link>
            <Link to="/catalog?category=Women" className="text-slate-600 dark:text-slate-300 hover:text-accent-500 transition-colors">Women</Link>
            <Link to="/catalog?category=Men" className="text-slate-600 dark:text-slate-300 hover:text-accent-500 transition-colors">Men</Link>
            <Link to="/catalog?category=Accessories" className="text-slate-600 dark:text-slate-300 hover:text-accent-500 transition-colors">Accessories</Link>
          </div>

          {/* Search bar & Voice mic inputs (Desktop) */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search premium apparel, boots, silk, formal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100/80 dark:bg-slate-900/80 text-xs text-slate-800 dark:text-slate-100 pl-4 pr-16 py-2.5 rounded-full border border-slate-200/50 dark:border-slate-800/50 outline-none focus:border-accent-500/80 dark:focus:border-accent-400/80 focus:bg-white dark:focus:bg-slate-950 transition-all shadow-inner"
            />
            <div className="absolute right-3 flex items-center gap-1.5">
              {voiceSupport && (
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  className={`p-1.5 rounded-full transition-colors flex items-center justify-center ${
                    isListening
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'text-slate-400 hover:text-accent-500 dark:hover:text-accent-400'
                  }`}
                  title="Voice Search"
                >
                  {isListening ? <MicOff size={13} /> : <Mic size={13} />}
                </button>
              )}
              <button
                type="submit"
                className="p-1.5 text-slate-400 hover:text-accent-500 dark:hover:text-accent-400 transition-colors flex items-center justify-center"
              >
                <Search size={13} />
              </button>
            </div>
          </form>

          {/* Action icons dropdowns and toggles */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Dark Mode switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all duration-150"
              title="Toggle theme"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Shopping Bag Badge */}
            <Link
              to="/cart"
              className="relative p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all duration-150"
            >
              <ShoppingBag size={18} />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-500 text-white font-sans font-bold text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950 animate-bounce-subtle">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Wishlist Link */}
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all duration-150"
              title="Wishlist"
            >
              <Heart size={18} />
            </Link>

            {/* User Account / Profile Dropdown options */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center gap-1.5 p-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-accent-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold font-sans">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  </button>

                  {/* Profile Dropdown panel */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl py-2 z-50 animate-fade-in font-sans text-xs">
                      <div className="px-4 py-2 border-b border-slate-200/50 dark:border-slate-800/50">
                        <p className="font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                      </div>
                      
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                        >
                          <LayoutDashboard size={14} className="text-accent-500" /> Admin Dashboard
                        </Link>
                      )}

                      <Link
                        to="/dashboard"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <User size={14} /> My Profile
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-left text-red-500 hover:bg-red-50/50 dark:hover:bg-red-950/20"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden lg:flex items-center gap-1 bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2 rounded-full font-bold text-xs shadow hover:scale-105 transition-all"
                >
                  Sign In <ArrowRight size={12} />
                </Link>
              )}
            </div>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col gap-4 animate-fade-in">
          {/* Mobile search */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="text"
              placeholder="Search catalogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 pl-4 pr-16 py-2 rounded-full border border-slate-200/50 dark:border-slate-800/50 outline-none focus:border-accent-500"
            />
            <div className="absolute right-3 flex items-center gap-1.5">
              {voiceSupport && (
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  className={`p-1 text-slate-400 ${isListening ? 'text-red-500 animate-pulse' : ''}`}
                >
                  <Mic size={13} />
                </button>
              )}
              <button type="submit" className="p-1 text-slate-400">
                <Search size={13} />
              </button>
            </div>
          </form>

          {/* Links list */}
          <div className="flex flex-col gap-3 font-semibold text-sm">
            <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-1 text-slate-700 dark:text-slate-300 hover:text-accent-500">Home</Link>
            <Link to="/catalog" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-1 text-slate-700 dark:text-slate-300 hover:text-accent-500">Shop All</Link>
            <Link to="/catalog?category=Women" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-1 text-slate-700 dark:text-slate-300 hover:text-accent-500">Women's apparel</Link>
            <Link to="/catalog?category=Men" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-1 text-slate-700 dark:text-slate-300 hover:text-accent-500">Men's apparel</Link>
            <Link to="/catalog?category=Accessories" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-1 text-slate-700 dark:text-slate-300 hover:text-accent-500">Accessories</Link>
            <Link to="/catalog?category=Footwear" onClick={() => setIsMobileMenuOpen(false)} className="px-2 py-1 text-slate-700 dark:text-slate-300 hover:text-accent-500">Footwear</Link>
          </div>

          {/* Session settings mobile footer */}
          <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-4 flex flex-col gap-2">
            {user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-2">
                  <div className="w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-white text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                  </div>
                </div>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-2 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-accent-500"
                  >
                    <LayoutDashboard size={14} /> Admin Panel
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-2 py-2 text-xs text-slate-700 dark:text-slate-300 hover:text-accent-500"
                >
                  <User size={14} /> My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2 py-2 text-xs text-red-500 hover:bg-red-50/50"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center justify-center bg-slate-900 dark:bg-white text-white dark:text-slate-950 py-2.5 rounded-full font-bold text-xs"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
