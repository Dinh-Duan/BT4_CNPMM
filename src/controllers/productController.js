const Product = require('../models/Product');
const Category = require('../models/Category');
const Campaign = require('../models/Campaign');
const Shop = require('../models/Shop');

// @desc    Get homepage data: new arrivals, bestsellers, on-sale, categories, banners
// @route   GET /api/products/homepage
// @access  Public
const getHomepageData = async (req, res, next) => {
  try {
    // Fetch categories
    const categories = await Category.find().limit(8).lean();

    // Fetch newest products (last 8 created)
    const newArrivals = await Product.find({ is_active: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('category', 'name slug')
      .lean();

    // Fetch bestsellers - products with most sold_count (fallback: random)
    // Since Product model doesn't have sold_count, we use average_rating desc
    const bestsellers = await Product.find({ is_active: true })
      .sort({ average_rating: -1, createdAt: -1 })
      .limit(8)
      .populate('category', 'name slug')
      .lean();

    // Fetch active campaigns/promotions
    const now = new Date();
    const campaigns = await Campaign.find({
      status: 'active',
      start_at: { $lte: now },
      end_at: { $gte: now }
    }).limit(4).lean();

    // Featured products (on sale / promoted - use a subset)
    const featured = await Product.find({ is_active: true })
      .sort({ average_rating: -1 })
      .skip(8)
      .limit(4)
      .populate('category', 'name slug')
      .lean();

    res.json({
      success: true,
      code: 200,
      message: 'Homepage data fetched',
      data: {
        categories,
        newArrivals,
        bestsellers,
        campaigns,
        featured
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      sort = 'newest',
      min_price,
      max_price
    } = req.query;

    const query = { is_active: true };

    if (category) query.category = category;
    if (search) query.$text = { $search: search };
    if (min_price || max_price) {
      query.base_price = {};
      if (min_price) query.base_price.$gte = Number(min_price);
      if (max_price) query.base_price.$lte = Number(max_price);
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { base_price: 1 },
      price_desc: { base_price: -1 },
      rating: { average_rating: -1 }
    };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('category', 'name slug')
      .lean();

    res.json({
      success: true,
      code: 200,
      message: 'Products fetched',
      data: {
        products,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, is_active: true })
      .populate('category', 'name slug')
      .populate('shop', 'name')
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        code: 404,
        message: 'Product not found'
      });
    }

    // Related products from same category
    const related = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      is_active: true
    })
      .limit(4)
      .lean();

    res.json({
      success: true,
      code: 200,
      message: 'Product fetched',
      data: { product, related }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHomepageData, getProducts, getProductBySlug };
