const supabase = require('../config/supabase');

const validateCoupon = async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Please provide coupon code' });
    }

    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase().trim())
      .eq('is_active', true)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (error || !coupon) {
      // Fallback sandbox coupons for offline testing
      const offlineCoupons = {
        'WELCOME10': { code: 'WELCOME10', discountPercentage: 10, minPurchaseAmt: 999 },
        'TEXVOR20': { code: 'TEXVOR20', discountPercentage: 20, minPurchaseAmt: 1999 },
        'FESTIVE30': { code: 'FESTIVE30', discountPercentage: 30, minPurchaseAmt: 2999 }
      };
      
      const matched = offlineCoupons[code.toUpperCase().trim()];
      if (matched) {
        if (subtotal < matched.minPurchaseAmt) {
          return res.status(400).json({
            success: false,
            message: `This coupon requires a minimum purchase of ₹${matched.minPurchaseAmt}. Your current subtotal is ₹${subtotal}.`
          });
        }
        let discount = (subtotal * matched.discountPercentage) / 100;
        return res.json({
          success: true,
          message: 'Coupon code applied successfully (Sandbox Mode)',
          data: {
            code: matched.code,
            discountPercentage: matched.discountPercentage,
            discountAmount: Math.round(discount)
          }
        });
      }
      return res.status(400).json({ success: false, message: 'Invalid or expired coupon code' });
    }

    if (subtotal < coupon.min_purchase_amt) {
      return res.status(400).json({
        success: false,
        message: `This coupon requires a minimum purchase of ₹${coupon.min_purchase_amt}. Your current subtotal is ₹${subtotal}.`
      });
    }

    let discount = (subtotal * coupon.discount_percentage) / 100;
    if (coupon.max_discount_amt && discount > coupon.max_discount_amt) {
      discount = coupon.max_discount_amt;
    }

    res.json({
      success: true,
      message: 'Coupon code applied successfully',
      data: {
        code: coupon.code,
        discountPercentage: coupon.discount_percentage,
        discountAmount: Math.round(discount)
      }
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  validateCoupon
};
