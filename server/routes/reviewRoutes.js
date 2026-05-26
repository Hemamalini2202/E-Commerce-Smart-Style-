const express = require('express');
const router = express.Router();
const {
  addProductReview,
  getProductReviews
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.route('/:productId')
  .get(getProductReviews)
  .post(protect, addProductReview);

module.exports = router;
