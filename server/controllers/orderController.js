const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod, totalAmount } = req.body;

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }

    // 1. Verify and decrement stock levels
    for (const item of items) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }
      if (dbProduct.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${item.name}. Available: ${dbProduct.stock}`
        });
      }
    }

    // Decrement stock in database
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // 2. Generate a unique, professional order number
    const orderNumber = `SS-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // 3. Setup standard dynamic delivery stages
    const deliveryStages = [
      { stage: 'Order Placed', description: 'Your order has been received.', completed: true, updatedAt: new Date() },
      { stage: 'Processing', description: 'We are preparing your items.', completed: true, updatedAt: new Date() },
      { stage: 'Shipped', description: 'Your package is on the way.', completed: false },
      { stage: 'Out for Delivery', description: 'The courier is delivering your order today.', completed: false },
      { stage: 'Delivered', description: 'Package handed over successfully.', completed: false }
    ];

    const paymentStatus = paymentMethod === 'Card Payment' ? 'Completed' : 'Pending';

    const order = await Order.create({
      user: req.user._id,
      orderNumber,
      items,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      totalAmount,
      deliveryStages,
      orderStatus: 'Processing'
    });

    // 4. Clear user cart since checkout was successful
    const userCart = await Cart.findOne({ user: req.user._id });
    if (userCart) {
      userCart.items = [];
      await userCart.save();
    }

    res.status(201).json({ success: true, message: 'Order placed successfully', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check if the user is owner or an admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status and tracking stages (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body; // 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.orderStatus = status;

    if (status === 'Cancelled') {
      // Revert stock levels if order gets cancelled
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity }
        });
      }
      // Set all stages after Processing to incomplete
      order.deliveryStages.forEach(s => {
        if (s.stage !== 'Order Placed' && s.stage !== 'Processing') {
          s.completed = false;
        }
      });
    } else {
      // Auto toggle deliveryStages completed states based on status progress
      let markAsCompleted = true;
      order.deliveryStages.forEach((s) => {
        if (status === 'Processing') {
          if (s.stage === 'Order Placed' || s.stage === 'Processing') {
            s.completed = true;
            s.updatedAt = new Date();
          } else {
            s.completed = false;
          }
        } else if (status === 'Shipped') {
          if (s.stage === 'Order Placed' || s.stage === 'Processing' || s.stage === 'Shipped') {
            if (!s.completed) {
              s.completed = true;
              s.updatedAt = new Date();
            }
          } else {
            s.completed = false;
          }
        } else if (status === 'Delivered') {
          s.completed = true;
          s.updatedAt = new Date();
          order.paymentStatus = 'Completed'; // Payment is guaranteed complete on delivery
        }
      });
    }

    await order.save();
    res.json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
