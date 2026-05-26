const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper to populate and return user cart
const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    model: 'Product',
    select: 'name price originalPrice images stock category'
  });
  
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// @desc    Get logged in user cart
// @route   GET /api/cart
// @access  Private
exports.getUserCart = async (req, res) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    res.json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
exports.addToCart = async (req, res) => {
  const { productId, quantity, size, color } = req.body;

  try {
    // Check if product exists and is in stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Check if item with same product, size, and color already exists in cart
    const existingIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        item.size === size &&
        item.color.name === color.name
    );

    if (existingIndex > -1) {
      // Increment quantity
      cart.items[existingIndex].quantity += Number(quantity || 1);
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity: Number(quantity || 1),
        size,
        color
      });
    }

    cart.updatedAt = Date.now();
    await cart.save();

    const populatedCart = await getPopulatedCart(req.user._id);
    res.json({ success: true, message: 'Item added to cart', cart: populatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update quantity of cart item
// @route   PUT /api/cart/:itemId
// @access  Private
exports.updateCartItem = async (req, res) => {
  const { quantity } = req.body;
  const itemId = req.params.itemId;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex((item) => item._id.toString() === itemId);

    if (itemIndex > -1) {
      if (Number(quantity) <= 0) {
        // Remove item if quantity is zero or negative
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = Number(quantity);
      }
      cart.updatedAt = Date.now();
      await cart.save();

      const populatedCart = await getPopulatedCart(req.user._id);
      res.json({ success: true, message: 'Cart updated', cart: populatedCart });
    } else {
      res.status(404).json({ success: false, message: 'Cart item not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
exports.removeFromCart = async (req, res) => {
  const itemId = req.params.itemId;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter((item) => item._id.toString() !== itemId);
    cart.updatedAt = Date.now();
    await cart.save();

    const populatedCart = await getPopulatedCart(req.user._id);
    res.json({ success: true, message: 'Item removed from cart', cart: populatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear user cart
// @route   POST /api/cart/clear
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      cart.updatedAt = Date.now();
      await cart.save();
    }
    res.json({ success: true, message: 'Cart cleared', cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
