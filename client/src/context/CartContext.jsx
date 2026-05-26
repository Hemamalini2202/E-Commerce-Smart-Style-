import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [cart, setCart] = useState(null);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  
  // Coupon codes
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Fetch cart from backend whenever token or user profile changes
  const fetchCart = async () => {
    if (!token) {
      setCart(null);
      setCartItemsCount(0);
      setCartTotal(0);
      return;
    }

    try {
      const res = await API.get('/cart');
      if (res.data.success && res.data.cart) {
        setCart(res.data.cart);
      }
    } catch (error) {
      console.error('Error fetching cart:', error.message);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [token, user]);

  // Recalculate metrics when cart changes
  useEffect(() => {
    if (!cart || !cart.items) {
      setCartItemsCount(0);
      setCartTotal(0);
      return;
    }

    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.items.reduce((sum, item) => {
      const price = item.product?.price || 0;
      return sum + price * item.quantity;
    }, 0);

    setCartItemsCount(count);
    setCartTotal(Math.round(total * 100) / 100);
  }, [cart]);

  // Add to cart
  const addToCart = async (productId, quantity, size, color) => {
    if (!token) {
      return { success: false, message: 'Please login to add items to cart' };
    }

    try {
      const res = await API.post('/cart', { productId, quantity, size, color });
      if (res.data.success) {
        setCart(res.data.cart);
        return { success: true, message: 'Added to cart successfully' };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add item to cart.'
      };
    }
  };

  // Update cart item quantity
  const updateQuantity = async (itemId, quantity) => {
    if (!token) return;

    try {
      const res = await API.put(`/cart/${itemId}`, { quantity });
      if (res.data.success) {
        setCart(res.data.cart);
      }
    } catch (error) {
      console.error('Failed to update cart quantity:', error.message);
    }
  };

  // Remove item from cart
  const removeFromCart = async (itemId) => {
    if (!token) return;

    try {
      const res = await API.delete(`/cart/${itemId}`);
      if (res.data.success) {
        setCart(res.data.cart);
        return { success: true };
      }
    } catch (error) {
      console.error('Failed to remove cart item:', error.message);
      return { success: false };
    }
  };

  // Clear cart
  const clearCart = async () => {
    if (!token) return;

    try {
      const res = await API.post('/cart/clear');
      if (res.data.success) {
        setCart(res.data.cart);
        setCouponCode('');
        setDiscountPercent(0);
        setCouponSuccess('');
        setCouponError('');
      }
    } catch (error) {
      console.error('Failed to clear cart:', error.message);
    }
  };

  // Apply Promo Coupon
  const applyCoupon = (code) => {
    setCouponError('');
    setCouponSuccess('');
    
    if (!code) {
      setCouponError('Please enter a coupon code');
      return false;
    }

    const formattedCode = code.toUpperCase().trim();

    if (formattedCode === 'SMARTSTYLE10') {
      setCouponCode(formattedCode);
      setDiscountPercent(10);
      setCouponSuccess('Promo code SMARTSTYLE10 (10% Off) applied!');
      return true;
    } else if (formattedCode === 'STYLE20') {
      setCouponCode(formattedCode);
      setDiscountPercent(20);
      setCouponSuccess('Promo code STYLE20 (20% Off) applied!');
      return true;
    } else if (formattedCode === 'SUMMER30') {
      setCouponCode(formattedCode);
      setDiscountPercent(30);
      setCouponSuccess('Promo code SUMMER30 (30% Off) applied!');
      return true;
    } else {
      setCouponError('Invalid coupon code. Try STYLE20 or SMARTSTYLE10.');
      return false;
    }
  };

  // Remove applied coupon
  const removeCoupon = () => {
    setCouponCode('');
    setDiscountPercent(0);
    setCouponSuccess('');
    setCouponError('');
  };

  // Computed values
  const shippingCost = cartTotal > 150 || cartTotal === 0 ? 0 : 15.00;
  const discountAmount = Math.round((cartTotal * (discountPercent / 100)) * 100) / 100;
  const finalTotal = Math.round((cartTotal + shippingCost - discountAmount) * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItemsCount,
        cartTotal,
        shippingCost,
        couponCode,
        discountPercent,
        discountAmount,
        finalTotal,
        couponError,
        couponSuccess,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
