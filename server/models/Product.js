const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a product description']
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['Men', 'Women', 'Accessories', 'Footwear']
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  originalPrice: {
    type: Number,
    required: [true, 'Please add an original price (for discounts/comparison)']
  },
  images: [
    {
      type: String,
      required: true
    }
  ],
  stock: {
    type: Number,
    required: [true, 'Please add stock count'],
    default: 0
  },
  sizes: [
    {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', '38', '39', '40', '41', '42', '43', '44']
    }
  ],
  colors: [
    {
      name: { type: String, required: true }, // e.g. 'Midnight Black'
      code: { type: String, required: true }  // e.g. '#1e293b'
    }
  ],
  ratings: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  },
  aiTags: [
    {
      type: String
    }
  ],
  trending: {
    type: Boolean,
    default: false
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', ProductSchema);
