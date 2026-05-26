import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [wishlist, setWishlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load profile whenever token changes
  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setUser(null);
        setWishlist([]);
        setRecentlyViewed([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Load user profile
        const profileRes = await API.get('/auth/profile');
        if (profileRes.data.success) {
          setUser(profileRes.data);
        }

        // Load user wishlist
        const wishlistRes = await API.get('/auth/wishlist');
        if (wishlistRes.data.success) {
          setWishlist(wishlistRes.data.wishlist || []);
        }

        // Load recently viewed
        const recentRes = await API.get('/products/user/recently-viewed');
        if (recentRes.data.success) {
          setRecentlyViewed(recentRes.data.recentlyViewed || []);
        }
      } catch (error) {
        console.error('Error loading user session:', error.message);
        // Wipe stale credentials
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please try again.'
      };
    }
  };

  // Register handler
  const register = async (name, email, password) => {
    try {
      const res = await API.post('/auth/register', { name, email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed. Please try again.'
      };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setWishlist([]);
    setRecentlyViewed([]);
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    try {
      const res = await API.put('/auth/profile', profileData);
      if (res.data.success) {
        setUser(res.data);
        if (res.data.token) {
          localStorage.setItem('token', res.data.token);
          setToken(res.data.token);
        }
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed.'
      };
    }
  };

  // Toggle wishlist item
  const toggleWishlist = async (productId) => {
    if (!user) {
      return { success: false, message: 'Please login to manage wishlist' };
    }

    const isAlreadyWishlisted = wishlist.some((item) => item._id === productId);

    try {
      if (isAlreadyWishlisted) {
        const res = await API.delete(`/auth/wishlist/${productId}`);
        if (res.data.success) {
          setWishlist(res.data.wishlist);
          return { success: true, action: 'removed' };
        }
      } else {
        const res = await API.post(`/auth/wishlist/${productId}`);
        if (res.data.success) {
          setWishlist(res.data.wishlist);
          return { success: true, action: 'added' };
        }
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update wishlist.'
      };
    }
  };

  // Check if product is bookmarked
  const isInWishlist = (productId) => {
    return wishlist.some((item) => item._id === productId);
  };

  // Add a product locally to recently viewed (so user gets visual updates instantly)
  const addRecentlyViewedLocally = (product) => {
    if (!product) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item._id !== product._id);
      filtered.unshift(product);
      return filtered.slice(0, 8);
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        wishlist,
        recentlyViewed,
        loading,
        login,
        register,
        logout,
        updateProfile,
        toggleWishlist,
        isInWishlist,
        addRecentlyViewedLocally
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
