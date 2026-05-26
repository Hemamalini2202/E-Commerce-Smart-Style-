const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Main Root route
app.get('/', (req, res) => {
  res.json({ message: 'SmartStyle Fashion E-Commerce REST API is active.' });
});

// Register routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

// Dynamic Auto-Seeder check on boot
const autoSeedDatabase = async () => {
  try {
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('Database empty! Initiating automatic data seeding...');
      
      // Seed default accounts
      const adminUser = await User.create({
        name: 'SmartStyle Admin',
        email: 'admin@smartstyle.com',
        password: 'adminpassword123',
        role: 'admin',
        address: {
          street: '100 Executive Boulevard',
          city: 'Metropolis',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        }
      });

      const standardUser = await User.create({
        name: 'Alex Mercer',
        email: 'alex@gmail.com',
        password: 'userpassword123',
        role: 'user',
        address: {
          street: '456 Fashion Avenue',
          city: 'New York',
          state: 'NY',
          zipCode: '10018',
          country: 'USA'
        }
      });

      // Initialize persistent empty carts
      await Cart.create({ user: adminUser._id, items: [] });
      await Cart.create({ user: standardUser._id, items: [] });

      // Core product seed catalog
      const initialProducts = [
        {
          name: 'Classic Minimalist Trench Coat',
          description: 'A timeless silhouette engineered in heavy-duty water-repellent cotton gabardine. Tailored with a double-breasted closure, storm flap, button-tab cuffs, and an adjustable belted waist. A masterclass in transitional outerwear.',
          category: 'Men',
          price: 149.99,
          originalPrice: 199.99,
          images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop'],
          stock: 12,
          sizes: ['S', 'M', 'L', 'XL'],
          colors: [
            { name: 'Classic Camel', code: '#c5a059' },
            { name: 'Midnight Black', code: '#1e293b' }
          ],
          aiTags: ['outerwear', 'classic', 'formal', 'minimalist', 'beige', 'winter', 'autumn'],
          trending: true,
          featured: true
        },
        {
          name: 'Urban Streetwear Oversized Hoodie',
          description: 'Crafted from premium 450gsm organic cotton French terry. Featuring a dropped shoulder cut, deep double-lined hood, kangaroo pockets, and robust ribbed trims. Pre-shrunk for the ultimate slouchy aesthetic.',
          category: 'Men',
          price: 79.99,
          originalPrice: 95.00,
          images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop'],
          stock: 25,
          sizes: ['S', 'M', 'L', 'XL', 'XXL'],
          colors: [
            { name: 'Charcoal Grey', code: '#4b5563' },
            { name: 'Olive Green', code: '#374151' }
          ],
          aiTags: ['streetwear', 'casual', 'cozy', 'hoodie', 'oversized', 'autumn', 'spring'],
          trending: true,
          featured: false
        },
        {
          name: 'V-Neck Silk Slip Dress',
          description: 'Luxurious heavy-drape pure mulberry silk cut on the bias to hug curves elegantly. Styled with thin adjustable spaghetti straps, double-lined bust, and a delicate cowl neckline. Perfect for sophisticated evening affairs.',
          category: 'Women',
          price: 119.99,
          originalPrice: 150.00,
          images: ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=800&auto=format&fit=crop'],
          stock: 8,
          sizes: ['XS', 'S', 'M', 'L'],
          colors: [
            { name: 'Ruby Wine', code: '#991b1b' },
            { name: 'Champagne Gold', code: '#fef08a' }
          ],
          aiTags: ['dress', 'silk', 'formal', 'elegant', 'party', 'summer', 'evening'],
          trending: true,
          featured: true
        },
        {
          name: 'Premium Slim-Fit Denim Jacket',
          description: 'Constructed from rugged 12oz raw Japanese denim. Featuring customized metal hardware, dual chest button flap pockets, adjustable waist tabs, and detailed contrast chain stitching. Develops a custom patina with age.',
          category: 'Men',
          price: 89.99,
          originalPrice: 110.00,
          images: ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?q=80&w=800&auto=format&fit=crop'],
          stock: 15,
          sizes: ['S', 'M', 'L', 'XL'],
          colors: [
            { name: 'Indigo Wash', code: '#1e3a8a' },
            { name: 'Light Acid Wash', code: '#60a5fa' }
          ],
          aiTags: ['denim', 'casual', 'jacket', 'indigo', 'classic', 'spring', 'autumn'],
          trending: false,
          featured: false
        },
        {
          name: 'Bohemian Floral Midi Dress',
          description: 'Lightweight breathable viscose crepe decorated with a vintage botanical print. Featuring balloon sleeves, a smocked bodice, and a tiered flowing skirt that moves gracefully. Finished with an invisible rear zipper.',
          category: 'Women',
          price: 95.00,
          originalPrice: 125.00,
          images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800&auto=format&fit=crop'],
          stock: 14,
          sizes: ['S', 'M', 'L', 'XL'],
          colors: [
            { name: 'Teal Meadow', code: '#0f766e' },
            { name: 'Blush Cream', code: '#fecdd3' }
          ],
          aiTags: ['dress', 'floral', 'boho', 'casual', 'summer', 'spring', 'midi'],
          trending: false,
          featured: true
        },
        {
          name: 'Tailored Charcoal Blazer',
          description: 'Expertly engineered wool-blend single-breasted blazer. Designed with structural notch lapels, kissing sleeve buttons, double vents, and fully-lined interior utility pockets. An essential item for the modern dresser.',
          category: 'Men',
          price: 135.00,
          originalPrice: 180.00,
          images: ['https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800&auto=format&fit=crop'],
          stock: 10,
          sizes: ['M', 'L', 'XL', 'XXL'],
          colors: [
            { name: 'Slate Grey', code: '#374151' },
            { name: 'Deep Navy', code: '#0f172a' }
          ],
          aiTags: ['formal', 'blazer', 'office', 'classic', 'smart-casual', 'winter', 'autumn'],
          trending: true,
          featured: true
        },
        {
          name: 'Cozy Knit Turtleneck Sweater',
          description: 'Finely spun from an exceptionally soft wool-alpaca blend. Boasting a relaxed neck collar, drop-shoulders, and a rich textured ribbed pattern. Keeps you perfectly insulated yet highly stylish throughout freezing days.',
          category: 'Women',
          price: 65.00,
          originalPrice: 85.00,
          images: ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop'],
          stock: 3,
          sizes: ['XS', 'S', 'M', 'L', 'XL'],
          colors: [
            { name: 'Oatmeal Heather', code: '#d1d5db' },
            { name: 'Sage Green', code: '#86efac' }
          ],
          aiTags: ['sweater', 'cozy', 'knitwear', 'casual', 'winter', 'autumn', 'warm'],
          trending: false,
          featured: false
        },
        {
          name: 'Wide-Leg Linen Trousers',
          description: 'High-waisted trousers woven in 100% natural pre-washed flax linen. Completed with double front pleats, comfortable side slip pockets, and a clean wide-cut profile. Ideal for keeping cool during sun-drenched walks.',
          category: 'Women',
          price: 75.00,
          originalPrice: 95.00,
          images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop'],
          stock: 18,
          sizes: ['S', 'M', 'L'],
          colors: [
            { name: 'Pure White', code: '#ffffff' },
            { name: 'Natural Sand', code: '#e5e7eb' }
          ],
          aiTags: ['trousers', 'linen', 'summer', 'minimalist', 'casual', 'wide-leg', 'spring'],
          trending: true,
          featured: false
        },
        {
          name: 'Sleek Leather Chelsea Boots',
          description: 'Handcrafted premium full-grain calfskin leather boots. Fitted with flexible elasticated side gussets, front/back pull tabs, breathable leather insoles, and robust welted rubber block outsoles. Merges comfort and sheer style.',
          category: 'Footwear',
          price: 159.99,
          originalPrice: 210.00,
          images: ['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=800&auto=format&fit=crop'],
          stock: 8,
          sizes: ['38', '39', '40', '41', '42', '43', '44'],
          colors: [
            { name: 'Espresso Brown', code: '#451a03' },
            { name: 'Polished Black', code: '#000000' }
          ],
          aiTags: ['footwear', 'leather', 'boots', 'classic', 'formal', 'smart-casual', 'winter'],
          trending: true,
          featured: true
        },
        {
          name: 'Retro Canvas Sneakers',
          description: 'Timeless low-top skate-inspired design, stitched in durable 14oz cotton canvas. Tailored with dual ventilation eyelets, cushiony foam footbeds, and premium vulcanized honeycomb rubber grip outsoles. A daily wardrobe hero.',
          category: 'Footwear',
          price: 59.99,
          originalPrice: 75.00,
          images: ['https://images.unsplash.com/photo-152596622243b-a121eb27e264?q=80&w=800&auto=format&fit=crop'],
          stock: 30,
          sizes: ['38', '39', '40', '41', '42', '43'],
          colors: [
            { name: 'Vintage Black', code: '#172554' },
            { name: 'Off-White Canvas', code: '#f8fafc' }
          ],
          aiTags: ['footwear', 'sneakers', 'casual', 'skate', 'retro', 'summer', 'daily'],
          trending: false,
          featured: false
        },
        {
          name: 'Modern Gold Hoops Set',
          description: 'A curated trio of lightweight tube hoops plated in stunning 18k yellow gold. Hypoallergenic nickel-free construction with secure click-lock latch back fasteners. The ultimate stackable accessory to polish any outfit.',
          category: 'Accessories',
          price: 29.99,
          originalPrice: 45.00,
          images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop'],
          stock: 50,
          sizes: ['One Size'],
          colors: [
            { name: 'Yellow Gold', code: '#fbbf24' }
          ],
          aiTags: ['accessories', 'jewelry', 'gold', 'minimalist', 'formal', 'elegant', 'women'],
          trending: false,
          featured: true
        },
        {
          name: 'Sleek Leather Messenger Bag',
          description: 'Constructed from premium vegetable-tanned oil pull-up leather. Built with a padded 15-inch laptop divider sleeve, brass buckles, comfortable padded shoulder straps, and quick-access magnetic flap snaps.',
          category: 'Accessories',
          price: 129.99,
          originalPrice: 175.00,
          images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop'],
          stock: 2,
          sizes: ['One Size'],
          colors: [
            { name: 'Tan Brown', code: '#78350f' },
            { name: 'Raven Black', code: '#0b1329' }
          ],
          aiTags: ['accessories', 'bag', 'leather', 'office', 'men', 'classic', 'laptop'],
          trending: true,
          featured: false
        }
      ];

      await Product.create(initialProducts);
      console.log('Database auto-seeded successfully!');
    } else {
      console.log('Database already populated. Skipping auto-seeding.');
    }
  } catch (err) {
    console.error('Auto-seeding check failed:', err.message);
  }
};

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  // Run auto-seeder check
  await autoSeedDatabase();
});
