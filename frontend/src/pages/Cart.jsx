import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { user, token, isOfflineMode } = useAuth();
  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    applyCoupon, 
    appliedCoupon, 
    couponError, 
    removeCoupon,
    getSubtotal, 
    getDiscountAmount, 
    getTax, 
    getShipping, 
    getGrandTotal 
  } = useCart();

  const navigate = useNavigate();

  // Coupon user typing state
  const [couponCodeTyped, setCouponCodeTyped] = useState('');
  const [verifyingCoupon, setVerifyingCoupon] = useState(false);

  // Address inputs
  const [shippingName, setShippingName] = useState(user?.name || '');
  const [shippingPhone, setShippingPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.addresses?.[0]?.street || '');
  const [city, setCity] = useState(user?.addresses?.[0]?.city || '');
  const [state, setState] = useState(user?.addresses?.[0]?.state || '');
  const [postalCode, setPostalCode] = useState(user?.addresses?.[0]?.postalCode || '');
  const [paymentMethod, setPaymentMethod] = useState('ONLINE'); // ONLINE default

  // Checkout process states
  const [placingOrder, setPlacingOrder] = useState(false);
  const [successOrderInfo, setSuccessOrderInfo] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  
  // Razorpay Gateway mock loader modal
  const [showPaymentGatewayModal, setShowPaymentGatewayModal] = useState(false);
  const [paymentParams, setPaymentParams] = useState(null);

  const handleApplyCouponSubmit = async (e) => {
    e.preventDefault();
    if (!couponCodeTyped.trim()) return;

    setVerifyingCoupon(true);
    await applyCoupon(couponCodeTyped);
    setVerifyingCoupon(false);
    setCouponCodeTyped('');
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setCheckoutError('');

    if (!user) {
      setCheckoutError('Please login or register to place your order');
      return;
    }

    if (!street || !city || !state || !postalCode) {
      setCheckoutError('Please fill your shipping address details completely');
      return;
    }

    setPlacingOrder(true);

    const orderPayload = {
      items: cartItems.map(item => ({
        product: item._id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
        color: item.color
      })),
      shippingAddress: {
        name: shippingName,
        phone: shippingPhone,
        street,
        city,
        state,
        postalCode
      },
      paymentMethod,
      couponCode: appliedCoupon?.code || ''
    };

    try {
      const endpoint = '/api/orders';
      const headers = { headers: { Authorization: `Bearer ${token}` } };
      
      const res = await axios.post(endpoint, orderPayload, headers);
      if (res.data.success) {
        const orderInfo = res.data; // Includes gatewayOrderId, orderId, amount, currency

        if (paymentMethod === 'ONLINE') {
          // Trigger simulated Razorpay pop up modal
          setPaymentParams(orderInfo);
          setShowPaymentGatewayModal(true);
        } else {
          // COD instant success
          setSuccessOrderInfo({ invoiceNumber: orderInfo.invoiceNumber });
          clearCart();
        }
      }
    } catch (err) {
      console.warn('[Checkout Server Down] running offline order placement fallback');
      
      // Offline fallback processing
      const invoiceMockStr = 'TXV-' + Date.now().toString().slice(-6) + '-' + Math.random().toString(36).substring(2, 4).toUpperCase();
      const mockOrderSummary = {
        invoiceNumber: invoiceMockStr,
        orderId: 'mock_ord_' + Date.now(),
        amount: getGrandTotal()
      };

      if (paymentMethod === 'ONLINE') {
        setPaymentParams(mockOrderSummary);
        setShowPaymentGatewayModal(true);
      } else {
        setSuccessOrderInfo({ invoiceNumber: invoiceMockStr });
        
        // Save to offline storage as user orders log
        const offlineOrders = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
        const newOfflineOrder = {
          _id: mockOrderSummary.orderId,
          invoiceNumber: invoiceMockStr,
          createdAt: new Date(),
          items: cartItems,
          shippingAddress: { name: shippingName, phone: shippingPhone, street, city, state, postalCode },
          paymentMethod,
          paymentStatus: 'pending',
          status: 'ordered',
          pricingDetails: {
            subtotal: getSubtotal(),
            tax: getTax(),
            shippingCost: getShipping(),
            discount: getDiscountAmount(),
            total: getGrandTotal()
          },
          trackingHistory: [{ status: 'ordered', description: 'Order created in offline mode (local database sandbox)' }]
        };

        // Decrement local inventory stock cache
        try {
          const savedProds = localStorage.getItem('offlineProducts');
          if (savedProds) {
            let products = JSON.parse(savedProds);
            let updated = products.map(p => {
              const matchingItems = cartItems.filter(item => item._id === p._id);
              if (matchingItems.length > 0) {
                let updatedSizesStock = { ...p.sizes_stock };
                matchingItems.forEach(item => {
                  const currentStockForSize = updatedSizesStock[item.size] !== undefined ? updatedSizesStock[item.size] : 10;
                  updatedSizesStock[item.size] = Math.max(0, currentStockForSize - item.quantity);
                });
                const updatedTotalStock = Object.values(updatedSizesStock).reduce((sum, v) => sum + v, 0);
                return {
                  ...p,
                  sizes_stock: updatedSizesStock,
                  stock: updatedTotalStock
                };
              }
              return p;
            });
            localStorage.setItem('offlineProducts', JSON.stringify(updated));
          }
        } catch (e) {
          console.warn('[Cart] Failed local stock decrement:', e);
        }

        localStorage.setItem('offlineOrders', JSON.stringify([newOfflineOrder, ...offlineOrders]));
        clearCart();
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleSimulatePaymentCapture = async (isSuccess = true) => {
    setShowPaymentGatewayModal(false);
    
    if (!isSuccess) {
      setCheckoutError('Payment transactions was aborted or declined by credentials');
      return;
    }

    setPlacingOrder(true);

    try {
      const endpoint = '/api/orders/verify';
      const headers = { Authorization: `Bearer ${token}` };
      const verifyPayload = {
        orderId: paymentParams.orderId,
        razorpay_order_id: paymentParams.gatewayOrderId || 'rzp_ord_mock_' + Date.now(),
        razorpay_payment_id: 'pay_capture_mock_' + Date.now(),
        razorpay_signature: 'sig_mock_' + Date.now()
      };

      const res = await axios.post(endpoint, verifyPayload, { headers });
      if (res.data.success) {
        setSuccessOrderInfo({ invoiceNumber: paymentParams.invoiceNumber });
        clearCart();
      }
    } catch (err) {
      console.warn('[Payment verify failed] executing offline capture save');
      
      // Save offline order paid status
      const offlineOrders = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
      const newOfflineOrder = {
        _id: paymentParams.orderId,
        invoiceNumber: paymentParams.invoiceNumber,
        createdAt: new Date(),
        items: cartItems,
        shippingAddress: { name: shippingName, phone: shippingPhone, street, city, state, postalCode },
        paymentMethod: 'ONLINE',
        paymentStatus: 'paid',
        status: 'ordered',
        pricingDetails: {
          subtotal: getSubtotal(),
          tax: getTax(),
          shippingCost: getShipping(),
          discount: getDiscountAmount(),
          total: paymentParams.amount || getGrandTotal()
        },
        trackingHistory: [{ status: 'ordered', description: 'Payment simulated successfully. Packing items.' }]
      };

      // Decrement local inventory stock cache
      try {
        const savedProds = localStorage.getItem('offlineProducts');
        if (savedProds) {
          let products = JSON.parse(savedProds);
          let updated = products.map(p => {
            const matchingItems = cartItems.filter(item => item._id === p._id);
            if (matchingItems.length > 0) {
              let updatedSizesStock = { ...p.sizes_stock };
              matchingItems.forEach(item => {
                const currentStockForSize = updatedSizesStock[item.size] !== undefined ? updatedSizesStock[item.size] : 10;
                updatedSizesStock[item.size] = Math.max(0, currentStockForSize - item.quantity);
              });
              const updatedTotalStock = Object.values(updatedSizesStock).reduce((sum, v) => sum + v, 0);
              return {
                ...p,
                sizes_stock: updatedSizesStock,
                stock: updatedTotalStock
              };
            }
            return p;
          });
          localStorage.setItem('offlineProducts', JSON.stringify(updated));
        }
      } catch (e) {
        console.warn('[Cart] Failed local stock decrement:', e);
      }

      localStorage.setItem('offlineOrders', JSON.stringify([newOfflineOrder, ...offlineOrders]));
      setSuccessOrderInfo({ invoiceNumber: paymentParams.invoiceNumber });
      clearCart();
    } finally {
      setPlacingOrder(false);
    }
  };

  // Success summary screens
  if (successOrderInfo) {
    return (
      <div className="container text-center animate-fade-in" style={{ padding: '100px 20px', minHeight: '70vh' }}>
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          padding: '40px',
          maxWidth: '550px',
          margin: 'auto'
        }}>
          <i className="fa-solid fa-circle-check" style={{ color: 'var(--gold-primary)', fontSize: '56px', marginBottom: '25px' }}></i>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', color: 'var(--text-primary)', marginBottom: '15px' }}>ORDER CONFIRMED</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.7', marginBottom: '20px' }}>
            Thank you for shopping with Texvor Menszone. Your order has been registered under invoice <strong style={{ color: 'var(--gold-primary)' }}>{successOrderInfo.invoiceNumber}</strong>.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '30px' }}>
            We sent an email invoice and SMS confirmation simulation to your registered parameters. You can track shipping milestones inside your profile.
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <Link to="/dashboard" className="btn-gold" style={{ fontSize: '11px' }}>Track Order</Link>
            <Link to="/products" className="btn-outline" style={{ fontSize: '11px' }}>Continue Styling</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '60px 10px', minHeight: '80vh', animation: 'fadeIn 0.5s ease-out' }}>
      
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '32px', textTransform: 'uppercase', marginBottom: '40px' }} className="text-center">
        Shopping Bag
      </h1>

      {cartItems.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          maxWidth: '600px',
          margin: 'auto'
        }}>
          <i className="fa-solid fa-bag-shopping" style={{ fontSize: '42px', color: 'var(--text-muted)', marginBottom: '20px' }}></i>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', marginBottom: '10px' }}>Your bag is currently empty</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '25px' }}>Explore shirts, cargos, or gold accoutrements to begin curation.</p>
          <Link to="/products" className="btn-gold">Discover Collection</Link>
        </div>
      ) : (
        /* Split shopping details and billing address details */
        <div style={{ display: 'flex', gap: '40px' }} className="cart-page-split">
          
          {/* Left Column: Cart items editor */}
          <div style={{ width: '58%', flexShrink: 0 }} className="cart-items-column">
            
            <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '25px' }}>
              Bag Items
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {cartItems.map((item, index) => (
                <div 
                  key={`${item._id}-${item.size}-${item.color}`}
                  style={{
                    display: 'flex',
                    gap: '20px',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    padding: '20px'
                  }}
                  className="cart-item-row"
                >
                  {/* Aspect Image selector wrapper */}
                  <div style={{
                    width: '90px',
                    height: '112px',
                    flexShrink: 0,
                    overflow: 'hidden',
                    backgroundColor: 'var(--bg-primary)'
                  }}>
                    <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>

                  {/* Summary adjustments labels */}
                  <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <div className="flex justify-between" style={{ gap: '15px' }}>
                      <h4 style={{ fontFamily: 'var(--font-accent)', fontSize: '14px', fontWeight: 600 }}>{item.name}</h4>
                      <span style={{ fontWeight: 700, fontSize: '14px' }}>₹{item.price * item.quantity}</span>
                    </div>

                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Size: {item.size} &nbsp;&bull;&nbsp; Color: {item.color}
                    </span>

                    {/* Quantity selectors & Bin button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: 'auto' }}>
                      <div style={{ display: 'inline-flex', border: '1px solid var(--border-color)' }}>
                        <button 
                          onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity - 1)}
                          style={{ width: '28px', height: '28px', background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}
                        >
                          -
                        </button>
                        <span style={{ width: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>{item.quantity}</span>
                        {(() => {
                          const sizeStockMap = item.sizes_stock || {};
                          const availableStock = sizeStockMap[item.size] !== undefined ? sizeStockMap[item.size] : (item.maxStock || 0);
                          const isMaxReached = item.quantity >= availableStock;

                          return (
                            <button 
                              onClick={() => {
                                if (isMaxReached) {
                                  alert(`Only ${availableStock} items are available in stock.`);
                                  return;
                                }
                                updateQuantity(item._id, item.size, item.color, item.quantity + 1);
                              }}
                              disabled={isMaxReached}
                              style={{ 
                                width: '28px', 
                                height: '28px', 
                                background: 'none', 
                                border: 'none', 
                                color: isMaxReached ? 'var(--text-muted)' : '#FFF', 
                                cursor: isMaxReached ? 'not-allowed' : 'pointer' 
                              }}
                            >
                              +
                            </button>
                          );
                        })()}
                      </div>

                      <button
                        onClick={() => removeFromCart(item._id, item.size, item.color)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--alert-danger)',
                          fontSize: '11px',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-accent)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

            {/* Coupons trigger block form */}
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              padding: '20px',
              marginTop: '30px'
            }}>
              <span className="form-label" style={{ display: 'block', marginBottom: '10px' }}>Apply Coupon Offer</span>
              
              {appliedCoupon ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(212, 175, 55, 0.05)', padding: '10px 15px', border: '1px dashed var(--gold-primary)' }}>
                  <div>
                    <span style={{ color: 'var(--gold-primary)', fontWeight: 700, fontSize: '12px' }}>{appliedCoupon.code} APPLIED</span>
                    <p style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>You saved ₹{getDiscountAmount()} on this order code</p>
                  </div>
                  <button 
                    onClick={removeCoupon}
                    style={{ background: 'none', border: 'none', color: 'var(--alert-danger)', cursor: 'pointer', fontSize: '11px' }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCouponSubmit} style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder="COUPON CODE (e.g. WELCOME10, TEXVOR20)"
                    value={couponCodeTyped}
                    onChange={(e) => setCouponCodeTyped(e.target.value)}
                    style={{
                      flexGrow: 1,
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      padding: '8px 12px',
                      fontSize: '11px'
                    }}
                  />
                  <button type="submit" className="btn-gold" style={{ padding: '8px 16px', fontSize: '11px' }} disabled={verifyingCoupon}>
                    {verifyingCoupon ? 'Verifying...' : 'Validate'}
                  </button>
                </form>
              )}

              {couponError && (
                <p style={{ color: 'var(--alert-danger)', fontSize: '11px', marginTop: '10px' }}>{couponError}</p>
              )}
            </div>

          </div>

          {/* Right Column: Checkout, Totals calculations, and Billing forms */}
          <div style={{ flexGrow: 1 }} className="cart-billing-column">
            
            <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              
              {/* Billing Address Details */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '25px'
              }}>
                <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>
                  1. Shipping Coordinates
                </h3>

                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" required value={shippingName} onChange={(e) => setShippingName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Contact</label>
                  <input type="text" className="form-input" required value={shippingPhone} onChange={(e) => setShippingPhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input type="text" className="form-input" required value={street} onChange={(e) => setStreet(e.target.value)} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }} className="grid-3-compact">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input type="text" className="form-input" style={{ padding: '8px' }} required value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input type="text" className="form-input" style={{ padding: '8px' }} required value={state} onChange={(e) => setState(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pin code</label>
                    <input type="text" className="form-input" style={{ padding: '8px' }} required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                  </div>
                </div>

                {/* Gateway option selection */}
                <div style={{ marginTop: '20px' }}>
                  <span className="form-label" style={{ display: 'block', marginBottom: '10px' }}>2. Payment Strategy</span>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                      <input type="radio" value="ONLINE" checked={paymentMethod === 'ONLINE'} onChange={() => setPaymentMethod('ONLINE')} style={{ accentColor: 'var(--gold-primary)' }} />
                      Online Payment (UPI/Cards)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                      <input type="radio" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} style={{ accentColor: 'var(--gold-primary)' }} />
                      Cash On Delivery (COD)
                    </label>
                  </div>
                </div>

              </div>

              {/* Order pricing summary aggregates */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '25px'
              }}>
                <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>
                  Order Summary
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--text-secondary)' }}>Bag Subtotal</span>
                    <span>₹{getSubtotal()}</span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between" style={{ color: 'var(--gold-primary)' }}>
                      <span>Coupon Discount ({appliedCoupon.code})</span>
                      <span>-₹{getDiscountAmount()}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span style={{ color: 'var(--text-secondary)' }}>Tax (GST 18%)</span>
                    <span>₹{getTax()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span style={{ color: 'var(--text-secondary)' }}>Shipping logistics cost</span>
                    <span>{getShipping() === 0 ? 'FREE' : `₹${getShipping()}`}</span>
                  </div>

                  <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '10px 0' }}></div>

                  <div className="flex justify-between" style={{ fontSize: '16px', fontWeight: 700 }}>
                    <span>Estimated Total</span>
                    <span style={{ color: 'var(--gold-primary)' }}>₹{getGrandTotal()}</span>
                  </div>
                </div>

                {checkoutError && (
                  <p style={{ color: 'var(--alert-danger)', fontSize: '11px', marginTop: '15px' }}>{checkoutError}</p>
                )}

                <button 
                  type="submit" 
                  className="btn-gold" 
                  disabled={placingOrder} 
                  style={{ width: '100%', padding: '16px', marginTop: '25px' }}
                >
                  {placingOrder ? 'PLACING ORDER...' : 'PLACE ORDER'}
                </button>
              </div>

            </form>

          </div>

        </div>
      )}

      {/* Glassmorphic simulated payment gateway pop up modal frame */}
      {showPaymentGatewayModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 200
        }}>
          <div className="glass-panel" style={{
            width: '450px',
            maxWidth: '90%',
            padding: '40px',
            border: '1px solid var(--gold-primary)',
            boxShadow: '0 8px 32px var(--gold-glow)'
          }}>
            <div className="text-center" style={{ marginBottom: '30px' }}>
              <i className="fa-solid fa-lock" style={{ color: 'var(--gold-primary)', fontSize: '24px', marginBottom: '10px' }}></i>
              <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '14px', color: '#FFF' }}>
                Secure Payment Gateway
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '11px', marginTop: '5px' }}>
                Simulating Merchant Integration: Razorpay Sandbox
              </p>
            </div>

            <div style={{
              backgroundColor: 'rgba(0,0,0,0.4)',
              border: '1px solid var(--border-color)',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '30px',
              fontSize: '13px',
              lineHeight: '1.6'
            }}>
              <p><strong>Merchant:</strong> TEXVOR MENSZONE</p>
              <p><strong>Invoice Reference:</strong> {paymentParams.invoiceNumber}</p>
              <p><strong>Grand Total Amount:</strong> <span style={{ color: 'var(--gold-primary)', fontWeight: 700 }}>₹{paymentParams.amount || getGrandTotal()}</span></p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
              <button 
                onClick={() => handleSimulatePaymentCapture(true)}
                className="btn-gold" 
                style={{ flexGrow: 1, padding: '12px' }}
              >
                Success Callback
              </button>
              <button 
                onClick={() => handleSimulatePaymentCapture(false)}
                className="btn-outline" 
                style={{ flexGrow: 1, padding: '12px', color: 'var(--alert-danger)', borderColor: 'var(--alert-danger)' }}
              >
                Decline Payment
              </button>
            </div>
            
            <p style={{ textSelf: 'center', fontSize: '9px', color: 'var(--text-muted)', marginTop: '20px', textAlign: 'center' }}>
              This simulates live callback verification keys verifyPaymentAndConfirmOrder. No real funds are moved.
            </p>
          </div>
        </div>
      )}

      {/* Styled inline selectors values */}
      <style>{`
        @media(max-width: 900px) {
          .cart-page-split {
            flex-direction: column !important;
          }
          .cart-items-column, .cart-billing-column {
            width: 100% !important;
          }
        }
        @media(max-width: 480px) {
          .cart-item-row {
            flex-direction: column !important;
          }
          .grid-3-compact {
            grid-template-columns: 1fr !important;
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
}
