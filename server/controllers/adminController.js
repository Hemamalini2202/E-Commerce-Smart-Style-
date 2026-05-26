const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get Admin Dashboard Analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getDashboardAnalytics = async (req, res) => {
  try {
    // 1. Total Sales (Revenue)
    const paidOrders = await Order.find({ paymentStatus: 'Completed' });
    const totalSales = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // 2. Count metrics
    const totalOrdersCount = await Order.countDocuments({});
    const totalProductsCount = await Product.countDocuments({});
    const totalUsersCount = await User.countDocuments({ role: 'user' });

    // 3. Low stock alert (stock < 5)
    const lowStockProducts = await Product.find({ stock: { $lt: 5 } }).select('name stock price category');

    // 4. Sales by category
    const allOrders = await Order.find({});
    const categorySales = {
      Men: 0,
      Women: 0,
      Accessories: 0,
      Footwear: 0
    };

    allOrders.forEach(order => {
      order.items.forEach(item => {
        // Find category from item (which has category via schema copy)
        // Wait, let's map categories
        const itemCategory = item.category || 'Accessories';
        if (categorySales[itemCategory] !== undefined) {
          categorySales[itemCategory] += item.price * item.quantity;
        } else {
          categorySales['Accessories'] += item.price * item.quantity;
        }
      });
    });

    // 5. Recent orders (last 6)
    const recentOrders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6);

    // 6. Sales Over Time (Chart Data - Last 7 days)
    const salesOverTime = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() - i);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

      const dailyOrders = await Order.find({
        createdAt: { $gte: startOfDay, $lte: endOfDay },
        paymentStatus: 'Completed'
      });

      const dayRevenue = dailyOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const label = targetDate.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });

      salesOverTime.push({
        label,
        revenue: Math.round(dayRevenue * 100) / 100,
        orders: dailyOrders.length
      });
    }

    res.json({
      success: true,
      analytics: {
        totalSales: Math.round(totalSales * 100) / 100,
        totalOrders: totalOrdersCount,
        totalProducts: totalProductsCount,
        totalUsers: totalUsersCount,
        lowStockAlerts: lowStockProducts,
        categorySales,
        recentOrders,
        salesOverTime
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users list (Admin only)
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
exports.updateUserRole = async (req, res) => {
  const { role } = req.body;

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.json({ success: true, message: 'User role updated successfully', user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deleting oneself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete own account' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
