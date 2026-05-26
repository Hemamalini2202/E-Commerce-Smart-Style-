const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getAIRecommendations,
  getFeaturedRecommendations,
  getRecentlyViewed,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

router.get('/recommendations/featured', getFeaturedRecommendations);
router.get('/user/recently-viewed', protect, getRecentlyViewed);

router.route('/:id')
  .get(getProductById)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

router.get('/:id/recommendations', getAIRecommendations);

module.exports = router;
