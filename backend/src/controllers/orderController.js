const supabase = require('../config/supabase');
const paymentService = require('../services/paymentService');
const notificationService = require('../services/notificationService');
const crypto = require('crypto');

const decrementProductStock = async (productId, size, quantity) => {
  try {
    const { data: p } = await supabase.from('products').select('stock, sizes_stock').eq('id', productId).single();
    if (p) {
      const currentSizesStock = p.sizes_stock || {};
      const currentSizeStock = currentSizesStock[size] !== undefined ? parseInt(currentSizesStock[size], 10) : 10;
      const newSizeStock = Math.max(0, currentSizeStock - quantity);
      
      const updatedSizesStock = {
        ...currentSizesStock,
        [size]: newSizeStock
      };

      // Compute new total global stock
      const newGlobalStock = Object.values(updatedSizesStock).reduce((sum, val) => sum + parseInt(val, 10), 0);

      await supabase.from('products').update({
        sizes_stock: updatedSizesStock,
        stock: newGlobalStock
      }).eq('id', productId);
    }
  } catch (e) {
    console.error('[Stock Decrement Error]:', e);
  }
};

const createOrder = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order bag' });
    }

    // Verify stocks and compute total price
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const { data: dbProduct, error: prodError } = await supabase
        .from('products')
        .select('*')
        .eq('id', item.product)
        .single();

      if (prodError || !dbProduct) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found in catalog` });
      }

      // Enforce size stock constraint checking
      const sizesStock = dbProduct.sizes_stock || {};
      const sizeStock = sizesStock[item.size] !== undefined ? parseInt(sizesStock[item.size], 10) : 10;
      if (sizeStock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${dbProduct.name} (Size ${item.size}). Only ${sizeStock} items left` });
      }

      const itemPrice = dbProduct.sale_price || dbProduct.price;
      subtotal += itemPrice * item.quantity;

      validatedItems.push({
        product: dbProduct.id,
        name: dbProduct.name,
        quantity: item.quantity,
        price: itemPrice,
        size: item.size,
        color: item.color,
        image: dbProduct.images[0]
      });
    }

    // Handle Coupons
    let discount = 0;
    if (couponCode) {
      const { data: coupon } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .eq('is_active', true)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (coupon) {
        if (subtotal >= coupon.min_purchase_amt) {
          discount = (subtotal * coupon.discount_percentage) / 100;
          if (coupon.max_discount_amt && discount > coupon.max_discount_amt) {
            discount = coupon.max_discount_amt;
          }
        }
      }
    }

    const tax = Math.round((subtotal - discount) * 0.18); // GST 18 percent
    const shippingCost = subtotal > 1500 ? 0 : 99; // Free shipping above 1500 INR
    const total = Math.round((subtotal - discount) + tax + shippingCost);

    // Create unique invoice string
    const invoiceNumber = 'TXV-' + Date.now().toString().slice(-6) + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();

    // Initiate payment gateway order
    let gatewayOrder = null;
    if (paymentMethod === 'ONLINE') {
      gatewayOrder = await paymentService.createPaymentOrder(total);
      if (!gatewayOrder.success) {
        return res.status(500).json({ success: false, message: 'Gateway integration crash' });
      }
    }

    const orderData = {
      user_id: req.user._id,
      items: validatedItems,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      payment_status: 'pending',
      pricing_details: {
        subtotal,
        tax,
        shippingCost,
        discount,
        couponCode,
        total
      },
      status: 'ordered',
      tracking_history: [{ status: 'ordered', description: 'Order successfully created and validated', timestamp: new Date() }],
      invoice_number: invoiceNumber,
      return_request: { status: 'none' }
    };

    if (gatewayOrder) {
      orderData.pricing_details.gateway_order_id = gatewayOrder.id;
    }

    const { data: order, error: insertError } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single();

    if (insertError || !order) {
      // Fallback offline sandbox match if database is placeholder
      if (supabase.supabaseUrl.includes('placeholder')) {
        return res.status(201).json({
          success: true,
          orderId: 'mock_ord_' + Date.now(),
          invoiceNumber,
          gatewayOrderId: gatewayOrder ? gatewayOrder.id : null,
          amount: total,
          currency: 'INR'
        });
      }
      return res.status(400).json({ success: false, message: insertError.message });
    }

    // If COD, decrement stock instantly and send email receipt simulation
    if (paymentMethod === 'COD') {
      for (const item of validatedItems) {
        await decrementProductStock(item.product, item.size, item.quantity);
      }

      // Generate invoice logs
      const invoiceHTML = notificationService.generateInvoiceHTML({
        invoiceNumber,
        createdAt: order.created_at,
        items: validatedItems,
        shippingAddress,
        pricingDetails: orderData.pricing_details
      });
      notificationService.sendEmailNotification(req.user.email, `Texvor Order Confirmation: ${invoiceNumber}`, `Your order has been placed successfully`, invoiceHTML);
      notificationService.sendSMSNotification(shippingAddress.phone, `Your Order ${invoiceNumber} at Texvor Menszone has been placed. Amount: INR ${total}. Thank you!`);
    }

    res.status(201).json({
      success: true,
      orderId: order.id,
      invoiceNumber,
      gatewayOrderId: gatewayOrder ? gatewayOrder.id : null,
      amount: total,
      currency: 'INR'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const verifyPaymentAndConfirmOrder = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    // Verify payments
    const verification = paymentService.verifyPayment({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (!verification.success) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchError || !order) {
      return res.status(404).json({ success: false, message: 'Order reference not found' });
    }

    const updatedTracking = [
      ...(order.tracking_history || []),
      { status: 'ordered', description: 'Payment online capture success. Preparing packing slip.', timestamp: new Date() }
    ];

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        tracking_history: updatedTracking
      })
      .eq('id', orderId)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ success: false, message: updateError.message });
    }

    // Decrement stocks
    for (const item of order.items) {
      await decrementProductStock(item.product, item.size, item.quantity);
    }

    // Trigger notification
    const invoiceHTML = notificationService.generateInvoiceHTML({
      invoiceNumber: order.invoice_number,
      createdAt: order.created_at,
      items: order.items,
      shippingAddress: order.shipping_address,
      pricingDetails: order.pricing_details
    });
    notificationService.sendEmailNotification(req.user.email, `Texvor Payment Confirmed: ${order.invoice_number}`, `Payment successful for order ${order.invoice_number}`, invoiceHTML);
    notificationService.sendSMSNotification(order.shipping_address.phone, `Payment confirmed for Texvor order ${order.invoice_number}. Preparing to dispatch.`);

    // Admin DB inventory alert Check
    for (const item of order.items) {
      const { data: checkP } = await supabase.from('products').select('*').eq('id', item.product).single();
      if (checkP && checkP.stock <= 5) {
        await supabase.from('notifications').insert([
          {
            is_admin_alert: true,
            title: 'Low Stock Danger',
            message: `Product ${checkP.name} is down to ${checkP.stock} items. Adjust inventory immediately.`
          }
        ]);
      }
    }

    res.json({ success: true, message: 'Payment verified and order verified' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    if (supabase.supabaseUrl.includes('placeholder')) {
      return res.status(503).json({ success: false, message: 'Database offline. Sandbox mode active.' });
    }
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', req.user._id)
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

const getOrderById = async (req, res) => {
  try {
    let query = supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id);

    // Regular customers are strictly restricted to viewing their own orders
    if (req.user.role !== 'admin') {
      query = query.eq('user_id', req.user._id);
    }

    const { data: order, error } = await query.single();

    if (error || !order) {
      return res.status(404).json({ success: false, message: 'Order details not found or access denied' });
    }

    res.json({
      success: true,
      data: {
        _id: order.id,
        id: order.id,
        invoiceNumber: order.invoice_number,
        createdAt: order.created_at,
        items: order.items,
        shippingAddress: order.shipping_address,
        paymentMethod: order.payment_method,
        paymentStatus: order.payment_status,
        status: order.status,
        pricingDetails: order.pricing_details,
        trackingHistory: order.tracking_history,
        returnRequest: order.return_request
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user._id)
      .single();

    if (fetchError || !order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.status !== 'ordered') {
      return res.status(400).json({ success: false, message: 'Orders that are already shipped/delivered cannot be cancelled.' });
    }

    const updatedTracking = [
      ...(order.tracking_history || []),
      { status: 'cancelled', description: 'Order cancelled by customer.', timestamp: new Date() }
    ];

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({
        status: 'cancelled',
        tracking_history: updatedTracking
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ success: false, message: updateError.message });
    }

    // Revert stock parameters
    for (const item of order.items) {
      const { data: p } = await supabase.from('products').select('stock').eq('id', item.product).single();
      if (p) {
        await supabase.from('products').update({ stock: p.stock + item.quantity }).eq('id', item.product);
      }
    }

    res.json({
      success: true,
      message: 'Order successfully cancelled',
      data: {
        _id: updatedOrder.id,
        id: updatedOrder.id,
        invoiceNumber: updatedOrder.invoice_number,
        status: updatedOrder.status,
        trackingHistory: updatedOrder.tracking_history
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const requestReturn = async (req, res) => {
  try {
    const { reason } = req.body;
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user._id)
      .single();

    if (fetchError || !order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.status !== 'delivered') {
      return res.status(400).json({ success: false, message: 'Returns can only be requested on delivered items' });
    }

    const returnRequest = {
      reason,
      status: 'pending',
      requestDate: new Date()
    };

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({ return_request: returnRequest })
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ success: false, message: updateError.message });
    }

    // Post notification to admins
    await supabase.from('notifications').insert([
      {
        is_admin_alert: true,
        title: 'Return Ticket Raised',
        message: `Return request registered for order invoice ${order.invoice_number}. Reason: "${reason}"`
      }
    ]);

    res.json({
      success: true,
      message: 'Return request submitted successfully',
      data: {
        _id: updatedOrder.id,
        id: updatedOrder.id,
        returnRequest: updatedOrder.return_request
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createOrder,
  verifyPaymentAndConfirmOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestReturn
};
