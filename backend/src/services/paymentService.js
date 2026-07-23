// Payment Service: razorpay & stripe handler file. Supporting mock fallback mode for development simplicity.
const crypto = require('crypto');

const createPaymentOrder = async (amount, currency = 'INR') => {
  const isMock = process.env.PAYMENT_GATEWAY !== 'razorpay';
  
  if (isMock) {
    // Generate a mock payment order
    const mockOrderId = 'order_mock_' + crypto.randomBytes(8).toString('hex');
    return {
      success: true,
      provider: 'mock',
      amount: amount,
      currency: currency,
      id: mockOrderId
    };
  } else {
    try {
      const Razorpay = require('razorpay');
      const rzp = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
      });

      const options = {
        amount: Math.round(amount * 100), // in paise
        currency: currency,
        receipt: 'rec_' + crypto.randomBytes(6).toString('hex')
      };

      const order = await rzp.orders.create(options);
      return {
        success: true,
        provider: 'razorpay',
        amount: amount,
        currency: currency,
        id: order.id
      };
    } catch (error) {
      console.error('[Razorpay Order Creation Failed]:', error);
      return { success: false, error: error.message };
    }
  }
};

const verifyPayment = (paymentData) => {
  const isMock = process.env.PAYMENT_GATEWAY !== 'razorpay';
  
  if (isMock) {
    // Simply declare payment matches if it's mock
    return {
      success: true,
      status: 'paid',
      transactionId: 'txn_' + crypto.randomBytes(8).toString('hex')
    };
  } else {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;
      const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
      shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
      const digest = shasum.digest('hex');

      if (digest === razorpay_signature) {
        return {
          success: true,
          status: 'paid',
          transactionId: razorpay_payment_id
        };
      } else {
        return {
          success: false,
          status: 'failed',
          message: 'Razorpay signature verification node check failed'
        };
      }
    } catch (error) {
      console.error('[Razorpay Verification Error]:', error);
      return { success: false, status: 'failed', error: error.message };
    }
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment
};
