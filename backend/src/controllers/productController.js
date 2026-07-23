const supabase = require('../config/supabase');
const aiService = require('../services/aiService');

const getProducts = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { category, size, color, sort, search, page = 1, limit = 12 } = req.query;

    let query = supabase.from('products').select('*', { count: 'exact' });

    // Category filter
    if (category) {
      query = query.eq('category', category);
    }

    // Size filter (array contains size)
    if (size) {
      query = query.filter('sizes', 'cs', `{${size}}`);
    }

    // Color filter (array contains color)
    if (color) {
      query = query.filter('colors', 'cs', `{${color}}`);
    }

    // Text search query
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`);
    }

    // Sorting rule
    if (sort === 'price_asc') {
      query = query.order('price', { ascending: true });
    } else if (sort === 'price_desc') {
      query = query.order('price', { ascending: false });
    } else if (sort === 'rating') {
      query = query.order('ratings', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    // Pagination
    const pageIndex = parseInt(page, 10) - 1;
    const limitCount = parseInt(limit, 10);
    const from = pageIndex * limitCount;
    const to = from + limitCount - 1;

    query = query.range(from, to);

    const { data: products, count, error } = await query;

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    // Fallback sandbox products if offline
    if (!products || products.length === 0) {
      // In sandbox mode, return empty or default list. Products catalog page will handle fallback anyway.
      return res.json({
        success: true,
        count: 0,
        totalCount: 0,
        totalPages: 0,
        currentPage: parseInt(page, 10),
        data: []
      });
    }

    // Map keys for frontend (_id compatibility)
    const formatted = products.map(p => ({
      _id: p.id,
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      salePrice: p.sale_price,
      category: p.category,
      sizes: p.sizes,
      colors: p.colors,
      images: p.images,
      stock: p.stock,
      ratings: p.ratings,
      numReviews: p.num_reviews,
      isFeatured: p.is_featured,
      isBestSeller: p.is_best_seller,
      tags: p.tags
    }));

    res.json({
      success: true,
      count: formatted.length,
      totalCount: count || formatted.length,
      totalPages: Math.ceil((count || formatted.length) / limitCount),
      currentPage: parseInt(page, 10),
      data: formatted
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getProductById = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !product) {
      return res.status(404).json({ success: false, message: 'Product not found in Supabase database' });
    }

    // Related products (same category, limit 4)
    const { data: related, error: relError } = await supabase
      .from('products')
      .select('*')
      .eq('category', product.category)
      .neq('id', product.id)
      .limit(4);

    const formattedProduct = {
      _id: product.id,
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      salePrice: product.sale_price,
      category: product.category,
      sizes: product.sizes,
      colors: product.colors,
      images: product.images,
      stock: product.stock,
      ratings: product.ratings,
      numReviews: product.num_reviews,
      isFeatured: product.is_featured,
      isBestSeller: product.is_best_seller,
      tags: product.tags
    };

    const formattedRelated = (related || []).map(r => ({
      _id: r.id,
      id: r.id,
      name: r.name,
      price: r.price,
      salePrice: r.sale_price,
      category: r.category,
      images: r.images,
      ratings: r.ratings
    }));

    res.json({
      success: true,
      data: formattedProduct,
      related: formattedRelated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : null;
    const recommendations = await aiService.getRecommendations(userId);
    res.json({ success: true, data: recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const triggerSmartSearch = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ success: false, message: 'Natural language search query represents a requirement' });
    }

    const parsedQuery = aiService.parseSmartSearch(query);
    console.log(`[AI Smart Search] Parsing: "${query}" => Filter:`, JSON.stringify(parsedQuery));

    // Construct Supabase filter query based on parsed items
    let queryBuilder = supabase.from('products').select('*');

    if (parsedQuery.category) queryBuilder = queryBuilder.eq('category', parsedQuery.category);
    if (parsedQuery.color) queryBuilder = queryBuilder.filter('colors', 'cs', `{${parsedQuery.color}}`);
    if (parsedQuery.size) queryBuilder = queryBuilder.filter('sizes', 'cs', `{${parsedQuery.size}}`);
    if (parsedQuery.price && parsedQuery.price.$lte) {
      queryBuilder = queryBuilder.lte('price', parsedQuery.price.$lte);
    }

    const { data: products, error } = await queryBuilder.limit(10);

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    const formatted = (products || []).map(p => ({
      _id: p.id,
      id: p.id,
      name: p.name,
      price: p.price,
      salePrice: p.sale_price,
      category: p.category,
      images: p.images,
      ratings: p.ratings,
      stock: p.stock
    }));

    res.json({
      success: true,
      parsedQuery,
      data: formatted
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getRecommendations,
  triggerSmartSearch
};
