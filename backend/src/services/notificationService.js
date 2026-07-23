// Notification Service: Handles order confirmations, return tickets, and inventory warnings.
// Using consoling / logs mock execution. Real systems can plug in Twilio or Nodemailer.

const sendEmailNotification = (toEmail, subject, text, htmlContent) => {
  console.log(`[SMTP Mailer Service] Simulation triggered:`);
  console.log(`  To: ${toEmail}`);
  console.log(`  Subject: ${subject}`);
  console.log(`  Content Preview: ${text.substring(0, 100)}...`);
  return true;
};

const sendSMSNotification = (phoneNumber, message) => {
  console.log(`[SMS Gateway Service] Simulation triggered:`);
  console.log(`  To: ${phoneNumber}`);
  console.log(`  Text: "${message}"`);
  return true;
};

const generateInvoiceHTML = (order) => {
  const dateStr = new Date(order.createdAt).toLocaleDateString();
  const itemsRows = order.items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name} (${item.size} / ${item.color})</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.price}</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.price * item.quantity}</td>
    </tr>
  `).join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; background-color: #fff; color: #333;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h2 style="margin: 0; color: #D4AF37; letter-spacing: 2px;">TEXVOR MENSZONE</h2>
        <p style="margin: 5px 0; font-size: 12px; color: #666; text-transform: uppercase;">Premium | Minimal | Luxury</p>
      </div>
      
      <table style="width: 100%; margin-bottom: 20px; font-size: 14px;">
        <tr>
          <td><strong>Invoice #:</strong> ${order.invoiceNumber || 'INV-TEMP'}</td>
          <td style="text-align: right;"><strong>Date:</strong> ${dateStr}</td>
        </tr>
        <tr>
          <td><strong>Bill To:</strong><br>${order.shippingAddress.name}<br>${order.shippingAddress.street}<br>${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.postalCode}</td>
          <td style="text-align: right; vertical-align: top;"><strong>Payment Method:</strong><br>${order.paymentMethod}</td>
        </tr>
      </table>

      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <thead>
          <tr style="background-color: #f7f7f7;">
            <th style="padding: 10px; border-bottom: 2px solid #ddd; text-align: left;">Item Selection</th>
            <th style="padding: 10px; border-bottom: 2px solid #ddd; text-align: center;">Qty</th>
            <th style="padding: 10px; border-bottom: 2px solid #ddd; text-align: right;">Unit Price</th>
            <th style="padding: 10px; border-bottom: 2px solid #ddd; text-align: right;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <table style="width: 100%; margin-top: 20px; font-size: 14px; text-align: right;">
        <tr>
          <td style="width: 70%; padding: 5px;">Subtotal:</td>
          <td style="font-weight: bold; width: 30%;">₹${order.pricingDetails.subtotal}</td>
        </tr>
        ${order.pricingDetails.discount > 0 ? `
        <tr>
          <td style="padding: 5px; color: #c5a030;">Coupon Discount (${order.pricingDetails.couponCode || ''}):</td>
          <td style="font-weight: bold; color: #c5a030;">-₹${order.pricingDetails.discount}</td>
        </tr>
        ` : ''}
        <tr>
          <td style="padding: 5px;">Tax (GST 18%):</td>
          <td style="font-weight: bold;">₹${order.pricingDetails.tax}</td>
        </tr>
        <tr>
          <td style="padding: 5px;">Shipping Cost:</td>
          <td style="font-weight: bold;">₹${order.pricingDetails.shippingCost}</td>
        </tr>
        <tr style="font-size: 16px; border-top: 2px solid #333;">
          <td style="padding: 10px 5px; font-weight: bold;">Grand Total:</td>
          <td style="padding: 10px 0; font-weight: bold; color: #D4AF37;">₹${order.pricingDetails.total}</td>
        </tr>
      </table>

      <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 11px; color: #999;">
        Thank you for shopping with TEXVOR MENSZONE.<br>For support, contact support@texvormenszone.com
      </div>
    </div>
  `;
};

module.exports = {
  sendEmailNotification,
  sendSMSNotification,
  generateInvoiceHTML
};
