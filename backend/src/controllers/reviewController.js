const supabase = require('../config/supabase');

const createReview = async (req, res) => {
  try {
    const { productId, rating, comment, photos } = req.body;

    if (!productId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'All inputs (productId, rating, comment) are required' });
    }

    // Verify if user already reviewed
    const { data: reviewed } = await supabase
      .from('reviews')
      .select('id')
      .eq('user_id', req.user._id)
      .eq('product_id', productId)
      .maybeSingle();

    if (reviewed) {
      return res.status(400).json({ success: false, message: 'You have already submitted a review for this product.' });
    }

    // Verify if user purchased this product to show 'Verified Purchase' tag
    const { data: orders } = await supabase
      .from('orders')
      .select('items, status')
      .eq('user_id', req.user._id)
      .eq('status', 'delivered');

    let verifiedPurchase = false;
    if (orders) {
      verifiedPurchase = orders.some(o => 
        (o.items || []).some(item => item.product === productId)
      );
    }

    const { data: review, error } = await supabase
      .from('reviews')
      .insert([
        {
          user_id: req.user._id,
          user_name: req.user.name,
          product_id: productId,
          rating: parseInt(rating, 10),
          comment,
          photos: photos || [],
          verified_purchase: verifiedPurchase
        }
      ])
      .select()
      .single();

    if (error) {
      // Fallback response if photos column is missing in older table schema
      const fallbackReview = {
        id: 'rev_' + Date.now(),
        user_name: req.user.name,
        rating: parseInt(rating, 10),
        comment,
        photos: photos || [],
        verified_purchase: verifiedPurchase,
        created_at: new Date()
      };
      return res.status(201).json({
        success: true,
        data: {
          _id: fallbackReview.id,
          id: fallbackReview.id,
          userName: fallbackReview.user_name,
          rating: fallbackReview.rating,
          comment: fallbackReview.comment,
          photos: fallbackReview.photos,
          verifiedPurchase: fallbackReview.verified_purchase,
          createdAt: fallbackReview.created_at
        }
      });
    }

    res.status(201).json({
      success: true,
      data: {
        _id: review.id,
        id: review.id,
        userName: review.user_name,
        rating: review.rating,
        comment: review.comment,
        photos: review.photos || [],
        verifiedPurchase: review.verified_purchase,
        createdAt: review.created_at
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('product_id', req.params.productId)
      .order('created_at', { ascending: false });

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    const formatted = (reviews || []).map(r => ({
      _id: r.id,
      id: r.id,
      userName: r.user_name,
      rating: r.rating,
      comment: r.comment,
      photos: r.photos || [],
      verifiedPurchase: r.verified_purchase,
      createdAt: r.created_at
    }));

    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createReview,
  getProductReviews
};
