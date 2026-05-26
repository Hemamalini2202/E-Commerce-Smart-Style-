const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get filtered/sorted products list
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { category, search, priceMin, priceMax, ratingMin, sort } = req.query;
    let query = {};

    // 1. Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // 2. Text Search / Voice Search Match
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { aiTags: { $regex: search, $options: 'i' } }
      ];
    }

    // 3. Price Range filter
    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = Number(priceMin);
      if (priceMax) query.price.$lte = Number(priceMax);
    }

    // 4. Rating filter
    if (ratingMin) {
      query.ratings = { $gte: Number(ratingMin) };
    }

    // Build the query execution
    let productsQuery = Product.find(query);

    // 5. Sorting Options
    if (sort) {
      switch (sort) {
        case 'price-low-high':
          productsQuery = productsQuery.sort({ price: 1 });
          break;
        case 'price-high-low':
          productsQuery = productsQuery.sort({ price: -1 });
          break;
        case 'new-arrivals':
          productsQuery = productsQuery.sort({ createdAt: -1 });
          break;
        case 'popularity':
          productsQuery = productsQuery.sort({ ratings: -1, numReviews: -1 });
          break;
        default:
          productsQuery = productsQuery.sort({ createdAt: -1 });
      }
    } else {
      productsQuery = productsQuery.sort({ createdAt: -1 });
    }

    const products = await productsQuery;
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // If request contains authorization token, update user's recently viewed list
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer')) {
      try {
        const token = authHeader.split(' ')[1];
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (user) {
          // Remove the product if it exists to place it at the front
          user.recentlyViewed = user.recentlyViewed.filter(
            (id) => id.toString() !== product._id.toString()
          );
          user.recentlyViewed.unshift(product._id);
          // Keep only top 8 recently viewed
          if (user.recentlyViewed.length > 8) {
            user.recentlyViewed.pop();
          }
          await user.save();
        }
      } catch (err) {
        // Silently catch token errors to avoid breaking public view of details
        console.error('Recently viewed tracking error:', err.message);
      }
    }

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get AI product recommendations
// @route   GET /api/products/:id/recommendations
// @access  Public
exports.getAIRecommendations = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      // Fallback: If product isn't found, return trending or popular items
      const fallback = await Product.find({ trending: true }).limit(5);
      return res.json({ success: true, recommendations: fallback });
    }

    // AI recommendation rule: Find products in the same category or with intersecting style/AI tags
    const targetTags = product.aiTags || [];
    
    // Query other products in the database
    const others = await Product.find({ _id: { $ne: product._id } });

    // Score products by matching tags and category
    const scored = others.map((item) => {
      let score = 0;
      // Category match
      if (item.category === product.category) {
        score += 3;
      }
      // AI style tags overlap
      const itemTags = item.aiTags || [];
      const overlaps = itemTags.filter((tag) => targetTags.includes(tag));
      score += overlaps.length * 2;

      return { product: item, score };
    });

    // Sort by high similarity score first and grab top 6 recommendations
    const recommendations = scored
      .filter((el) => el.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((el) => el.product);

    // If few or no scored recommendations, fill with general category products
    if (recommendations.length < 4) {
      const remainingCount = 6 - recommendations.length;
      const fillProducts = await Product.find({
        _id: { $ne: product._id, $nin: recommendations.map((r) => r._id) },
        category: product.category
      }).limit(remainingCount);
      recommendations.push(...fillProducts);
    }

    res.json({ success: true, recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get global AI recommendations (for homepage carousel/banners)
// @route   GET /api/products/recommendations/featured
// @access  Public
exports.getFeaturedRecommendations = async (req, res) => {
  try {
    // Return custom featured products matching modern tag mixes
    const featured = await Product.find({ featured: true }).limit(6);
    const trending = await Product.find({ trending: true }).limit(6);
    
    // Merge list, filtering out duplicates
    const combined = [...featured];
    trending.forEach(item => {
      if (!combined.some(c => c._id.toString() === item._id.toString())) {
        combined.push(item);
      }
    });

    res.json({ success: true, recommendations: combined.slice(0, 8) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's recently viewed products list
// @route   GET /api/products/user/recently-viewed
// @access  Private
exports.getRecentlyViewed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('recentlyViewed');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, recentlyViewed: user.recentlyViewed });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
