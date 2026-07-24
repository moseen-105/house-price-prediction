const supabase = require('../config/supabase');
const aiService = require('../services/aiService');

const getDashboardStats = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    // 1. Fetch non-cancelled orders
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .neq('status', 'cancelled');

    // 2. Fetch counts
    const { count: customersCount, error: custError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'customer');

    const { count: productsCount, error: prodError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    const { count: lowStockCount, error: stockError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .lte('stock', 5);

    const { count: couponsCount } = await supabase
      .from('coupons')
      .select('*', { count: 'exact', head: true });

    const totalRevenue = (orders || []).reduce((acc, curr) => acc + (curr.pricing_details?.total || 0), 0);

    // Category Sales breakdown
    const categoryStats = {};
    (orders || []).forEach(order => {
      (order.items || []).forEach(item => {
        const cat = item.category || 'Standard';
        categoryStats[cat] = (categoryStats[cat] || 0) + (item.price * item.quantity);
      });
    });

    const categoryBreakdown = Object.keys(categoryStats).map(key => ({
      name: key,
      value: categoryStats[key]
    }));

    res.json({
      success: true,
      stats: {
        totalSales: totalRevenue,
        totalOrders: orders ? orders.length : 0,
        totalUsers: customersCount || 0,
        lowStockCount: lowStockCount || 0,
        activeCoupons: couponsCount || 0
      },
      categoryBreakdown,
      forecasts: [
        { month: 'Next Month (Projected)', revenue: Math.round(totalRevenue * 1.25) || 58900, qty: 22, growth: 28 },
        { month: 'Month 2 (Projected)', revenue: Math.round(totalRevenue * 1.55) || 74200, qty: 29, growth: 62 },
        { month: 'Month 3 (Projected)', revenue: Math.round(totalRevenue * 1.95) || 91000, qty: 36, growth: 98 }
      ]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAIAnalytics = async (req, res) => {
  try {
    const analytics = await aiService.getAIAnalytics();
    res.json(analytics);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    const formatted = (orders || []).map(o => ({
      _id: o.id,
      id: o.id,
      invoiceNumber: o.invoice_number,
      createdAt: o.created_at,
      items: o.items,
      shippingAddress: o.shipping_address,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status,
      status: o.status,
      pricingDetails: o.pricing_details,
      trackingHistory: o.tracking_history,
      returnRequest: o.return_request
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status, description } = req.body;
    
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !order) {
      return res.status(404).json({ success: false, message: 'Order reference not found' });
    }

    const trackingHistory = [
      ...(order.tracking_history || []),
      {
        status,
        description: description || `Order marked as ${status}`,
        timestamp: new Date()
      }
    ];

    const updates = { status, tracking_history: trackingHistory };
    if (status === 'delivered') {
      updates.payment_status = 'paid';
    }

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ success: false, message: updateError.message });
    }

    res.json({ success: true, message: `Status configured to ${status}`, data: updatedOrder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllCustomers = async (req, res) => {
  try {
    const { data: customers, error } = await supabase
      .from('users')
      .select('id, name, email, role, phone, addresses, created_at')
      .eq('role', 'customer')
      .order('created_at', { ascending: false });

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    const formatted = (customers || []).map(c => ({
      _id: c.id,
      id: c.id,
      name: c.name,
      email: c.email,
      role: c.role,
      phone: c.phone,
      addresses: c.addresses,
      createdAt: c.created_at
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// CRUD for Products
const createProduct = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { name, description, price, salePrice, category, sizes, colors, images, stock, tags, isFeatured, isBestSeller, sizes_stock } = req.body;

    const { data: product, error } = await supabase
      .from('products')
      .insert([
        {
          name,
          description,
          price,
          sale_price: salePrice,
          category,
          sizes: sizes || [],
          colors: colors || [],
          images: images || [],
          stock: stock || 0,
          sizes_stock: sizes_stock || {},
          is_featured: isFeatured || false,
          is_best_seller: isBestSeller || false,
          tags: tags || [],
          ratings: 5,
          num_reviews: 0
        }
      ])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    res.status(201).json({
      success: true,
      data: {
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
        stock: product.stock
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, price, salePrice, category, sizes, colors, images, stock, tags, isFeatured, isBestSeller, sizes_stock } = req.body;
    
    const updates = {
      name,
      description,
      price,
      sale_price: salePrice,
      category,
      sizes,
      colors,
      images,
      stock,
      sizes_stock,
      tags,
      is_featured: isFeatured,
      is_best_seller: isBestSeller
    };

    // Remove undefined properties
    Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

    const { data: product, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !product) {
      return res.status(404).json({ success: false, message: error?.message || 'Product not found' });
    }

    res.json({
      success: true,
      data: {
        _id: product.id,
        id: product.id,
        name: product.name,
        price: product.price,
        salePrice: product.sale_price,
        stock: product.stock
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product successfully deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateProductStock = async (req, res) => {
  try {
    const { stock, sizes_stock } = req.body;
    
    if (stock === undefined && !sizes_stock) {
      return res.status(400).json({ success: false, message: 'Stock value or sizes_stock object is required' });
    }

    const updates = {};
    if (stock !== undefined) updates.stock = Math.max(0, parseInt(stock, 10));
    if (sizes_stock) {
      updates.sizes_stock = sizes_stock;
      const sum = Object.values(sizes_stock).reduce((acc, val) => acc + (parseInt(val, 10) || 0), 0);
      updates.stock = sum;
    }

    const { data: updatedProduct, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !updatedProduct) {
      return res.status(404).json({ success: false, message: error?.message || 'Product not found' });
    }

    res.json({
      success: true,
      message: `Stock updated successfully for ${updatedProduct.name}`,
      data: {
        _id: updatedProduct.id,
        id: updatedProduct.id,
        name: updatedProduct.name,
        stock: updatedProduct.stock,
        sizes_stock: updatedProduct.sizes_stock
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Coupon Management
const createCoupon = async (req, res) => {
  try {
    const { code, discountPercentage, minPurchaseAmt, expiresAt } = req.body;
    
    // Check if exists
    const { data: exists } = await supabase
      .from('coupons')
      .select('id')
      .eq('code', code.toUpperCase().trim())
      .maybeSingle();

    if (exists) {
      return res.status(400).json({ success: false, message: 'Coupon design already exists' });
    }

    const { data: coupon, error } = await supabase
      .from('coupons')
      .insert([
        {
          code: code.toUpperCase().trim(),
          discount_percentage: discountPercentage,
          min_purchase_amt: minPurchaseAmt,
          expires_at: new Date(expiresAt).toISOString()
        }
      ])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAllCoupons = async (req, res) => {
  try {
    const { data: coupons, error } = await supabase
      .from('coupons')
      .select('*')
      .order('expires_at', { ascending: false });

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    res.json({ success: true, data: coupons || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin Notifications/Alerts
const getAdminAlerts = async (req, res) => {
  try {
    const { data: alerts, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('is_admin_alert', true)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    res.json({ success: true, data: alerts || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const readAdminAlert = async (req, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', req.params.id);

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
    res.json({ success: true, message: 'Alert configured as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getDashboardStats,
  getAIAnalytics,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
  createCoupon,
  getAdminAlerts,
  readAdminAlert,
  getAllCoupons
};
