import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, token, logout, addAddress, deleteAddress, isOfflineMode } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // orders | address | info

  // Address Form states
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [addressSuccess, setAddressSuccess] = useState('');

  // Selected Order Detail Modal for trackings
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnSubmitting, setReturnSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return;
      setLoadingOrders(true);
      
      try {
        const res = await axios.get('/api/orders/myorders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.warn('[Profile Orders] Backend offline, loading sandbox offline orders');
        
        // Grab from local storage
        const savedOfflineOrders = localStorage.getItem('offlineOrders');
        if (savedOfflineOrders) {
          setOrders(JSON.parse(savedOfflineOrders));
        } else {
          // Put clean demo orders as seeds inside local storage if none exists
          const demoOrdersSeed = [
            {
              _id: 'seed_ord_1',
              invoiceNumber: 'TXV-982741-K9',
              createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
              items: [
                { name: 'Luxury Mandarin Collar Shirt', quantity: 1, price: 1999, size: 'M', color: 'White', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80' },
                { name: 'Minimalist Matte Gold Steel Watch', quantity: 1, price: 3499, size: 'M', color: 'Gold', image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80' }
              ],
              shippingAddress: { name: 'Mohmd Moseen', phone: '+918888888888', street: '12th Luxury Avenue, Banjara Hills', city: 'Hyderabad', state: 'Telangana', postalCode: '500034' },
              paymentMethod: 'ONLINE',
              paymentStatus: 'paid',
              status: 'shipped',
              pricingDetails: { subtotal: 5498, tax: 989, shippingCost: 0, discount: 0, total: 6487 },
              trackingHistory: [
                { status: 'ordered', description: 'Order created and payment completed successfully', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
                { status: 'shipped', description: 'Package handed over to BlueDart Courier. Tracking: 9812401', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
              ]
            }
          ];
          localStorage.setItem('offlineOrders', JSON.stringify(demoOrdersSeed));
          setOrders(demoOrdersSeed);
        }
      } finally {
        setLoadingOrders(false);
      }
    };
    
    if (user) {
      fetchOrders();
    }
  }, [user, token]);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setAddressSuccess('');

    const newAddr = { name, phone, street, city, state, postalCode, isDefault: false };
    const res = await addAddress(newAddr);
    
    if (res.success) {
      setAddressSuccess('Address successfully registered to your directory!');
      setName('');
      setPhone('');
      setStreet('');
      setCity('');
      setState('');
      setPostalCode('');
    }
  };

  const handleCancelOrderSubmit = async (orderId) => {
    if (!window.confirm('Are you absolutely sure you want to cancel this order?')) return;

    try {
      const res = await axios.put(`/api/orders/${orderId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: 'cancelled' } : o));
        if (selectedOrder?._id === orderId) {
          setSelectedOrder(prev => ({ ...prev, status: 'cancelled' }));
        }
      }
    } catch (e) {
      console.warn('[Cancel Order] Backend offline, applying mock cancellation logic');
      const updated = orders.map(o => {
        if (o._id === orderId) {
          return {
            ...o,
            status: 'cancelled',
            trackingHistory: [...o.trackingHistory, { status: 'cancelled', description: 'Order cancelled by Customer.' }]
          };
        }
        return o;
      });
      setOrders(updated);
      localStorage.setItem('offlineOrders', JSON.stringify(updated));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(prev => ({ 
          ...prev, 
          status: 'cancelled', 
          trackingHistory: [...prev.trackingHistory, { status: 'cancelled', description: 'Order cancelled by Customer (Offline mode).' }] 
        }));
      }
    }
  };

  const handleReturnRequestSubmit = async (e) => {
    e.preventDefault();
    if (!returnReason.trim()) return;

    setReturnSubmitting(true);

    try {
      const res = await axios.put(`/api/orders/${selectedOrder._id}/return`, { reason: returnReason }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o._id === selectedOrder._id ? { ...o, returnRequest: res.data.data.returnRequest } : o));
        setSelectedOrder(res.data.data);
        setReturnReason('');
      }
    } catch (err) {
      console.warn('[Return Order Failed] executing client mock return logic');
      const updated = orders.map(o => {
        if (o._id === selectedOrder._id) {
          return {
            ...o,
            returnRequest: {
              reason: returnReason,
              status: 'pending',
              requestDate: new Date()
            }
          };
        }
        return o;
      });
      setOrders(updated);
      localStorage.setItem('offlineOrders', JSON.stringify(updated));
      setSelectedOrder(prev => ({
        ...prev,
        returnRequest: {
          reason: returnReason,
          status: 'pending',
          requestDate: new Date()
        }
      }));
      setReturnReason('');
    } finally {
      setReturnSubmitting(false);
    }
  };

  const getStatusStepInt = (status) => {
    if (status === 'ordered') return 1;
    if (status === 'shipped') return 2;
    if (status === 'out_for_delivery') return 3;
    if (status === 'delivered') return 4;
    return 0; // cancelled
  };

  if (!user) return null;

  return (
    <div className="container" style={{ padding: '60px 10px', minHeight: '80vh', animation: 'fadeIn 0.5s ease-out' }}>
      
      {/* Upper Account summary headers */}
      <div style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        padding: '30px',
        marginBottom: '40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{ fontSize: '10px', color: 'var(--gold-primary)', fontFamily: 'var(--font-accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>
            Customer Dashboard
          </span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', color: 'var(--text-primary)', marginTop: '5px' }}>
            Welcome, {user.name}
          </h2>
          {isOfflineMode && (
            <span style={{ fontSize: '10px', color: 'var(--alert-warning)', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginTop: '5px' }}>
              <i className="fa-solid fa-cloud-slash" style={{ marginRight: '5px' }}></i>Offline local Sandbox active
            </span>
          )}
        </div>

        <button onClick={logout} className="btn-outline" style={{ padding: '10px 20px', fontSize: '11px', color: 'var(--alert-danger)', borderColor: 'var(--border-color)' }}>
          Sign Out
        </button>
      </div>

      <div style={{ display: 'flex', gap: '30px' }} className="profile-layout-split">
        
        {/* Navigation Sidebar */}
        <aside className="profile-tabs-sidebar" style={{ width: '220px', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`profile-tab-button ${activeTab === 'orders' ? 'active' : ''}`}
            >
              Order History
            </button>
            <button 
              onClick={() => setActiveTab('address')}
              className={`profile-tab-button ${activeTab === 'address' ? 'active' : ''}`}
            >
              Address Book
            </button>
            <button 
              onClick={() => setActiveTab('info')}
              className={`profile-tab-button ${activeTab === 'info' ? 'active' : ''}`}
            >
              Account Details
            </button>
          </div>
        </aside>

        {/* Content Pane */}
        <main style={{ flexGrow: 1 }} className="profile-main-content">
          
          {/* TAB 1: Order checklist */}
          {activeTab === 'orders' && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '25px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                Your Orders Lists
              </h3>

              {loadingOrders ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
                  <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '32px' }}></i>
                </div>
              ) : orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                  <i className="fa-solid fa-receipt" style={{ fontSize: '32px', color: 'var(--text-muted)', marginBottom: '15px' }}></i>
                  <h4 style={{ marginBottom: '10px' }}>No order history</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>You haven't checked out any luxury wear yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {orders.map(order => (
                    <div 
                      key={order._id}
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        padding: '20px'
                      }}
                    >
                      <div className="flex justify-between align-center" style={{ flexWrap: 'wrap', gap: '15px', borderBottom: '1px solid #1a1a1a', paddingBottom: '15px', marginBottom: '15px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>INVOICE:</span>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold-primary)', marginLeft: '6px' }}>{order.invoiceNumber}</span>
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>PLACED:</span>
                          <span style={{ fontSize: '12px', color: 'var(--text-primary)', marginLeft: '6px' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>STATUS:</span>
                          <span style={{ 
                            fontSize: '10px', 
                            fontFamily: 'var(--font-accent)', 
                            fontWeight: 700, 
                            textTransform: 'uppercase', 
                            letterSpacing: '1px', 
                            color: order.status === 'delivered' ? 'var(--alert-success)' : (order.status === 'cancelled' ? 'var(--alert-danger)' : 'var(--alert-warning)'),
                            marginLeft: '6px'
                          }}>
                            {order.status}
                          </span>
                        </div>
                      </div>

                      {/* Items previews list */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                        {order.items.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', gap: '15px', fontSize: '13px' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{item.name} ({item.size} / {item.color})</span>
                            <span style={{ color: 'var(--text-muted)' }}>x {item.quantity}</span>
                            <span style={{ marginLeft: 'auto', fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Bottom line trigger info buttons */}
                      <div className="flex justify-between align-center" style={{ flexWrap: 'wrap', gap: '15px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>GRAND TOTAL:</span>
                          <span style={{ fontSize: '15px', fontWeight: 700, marginLeft: '6px', color: 'var(--gold-primary)' }}>₹{order.pricingDetails.total}</span>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button 
                            onClick={() => setSelectedOrder(order)}
                            className="btn-outline" 
                            style={{ padding: '8px 16px', fontSize: '10px' }}
                          >
                            Track & Return Details
                          </button>
                          
                          {order.status === 'ordered' && (
                            <button
                              onClick={() => handleCancelOrderSubmit(order._id)}
                              style={{
                                color: 'var(--alert-danger)',
                                border: '1px solid var(--border-color)',
                                background: 'none',
                                padding: '8px 16px',
                                fontSize: '10px',
                                cursor: 'pointer',
                                textTransform: 'uppercase',
                                fontFamily: 'var(--font-accent)'
                              }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Address book manager */}
          {activeTab === 'address' && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '25px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                Your Shipping Directory
              </h3>

              {/* Saved Address book card layouts */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '20px',
                marginBottom: '40px'
              }} className="addresses-grid">
                
                {(!user.addresses || user.addresses.length === 0) ? (
                  <p style={{ gridColumn: 'span 2', color: 'var(--text-muted)', fontSize: '12px' }}>No address configurations saved. Add address metadata below.</p>
                ) : user.addresses.map(addr => (
                  <div 
                    key={addr._id}
                    style={{
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-secondary)',
                      padding: '20px',
                      position: 'relative'
                    }}
                  >
                    <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--gold-primary)', marginBottom: '10px' }}>
                      {addr.name} {addr.isDefault && '(Default Address)'}
                    </h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: '1.6' }}>
                      {addr.street}<br />
                      {addr.city}, {addr.state} - {addr.postalCode}<br />
                      Phone: {addr.phone}
                    </p>
                    <button 
                      onClick={() => deleteAddress(addr._id)}
                      style={{
                        position: 'absolute',
                        top: '15px',
                        right: '15px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--alert-danger)',
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                      title="Delete Address"
                    >
                      <i className="fa-solid fa-trash-can animate-scale"></i>
                    </button>
                  </div>
                ))}
              </div>

              {/* Form Add address registers */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '30px'
              }}>
                <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', marginBottom: '20px' }}>
                  Register New Address
                </h4>

                <form onSubmit={handleAddressSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="grid-2">
                    <div className="form-group">
                      <span className="form-label">Receiver Name</span>
                      <input type="text" className="form-input" required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label">Contact Phone</span>
                      <input type="text" className="form-input" required value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <span className="form-label">Street Address</span>
                    <input type="text" className="form-input" required value={street} onChange={(e) => setStreet(e.target.value)} />
                  </div>

                  <div className="grid-3">
                    <div className="form-group">
                      <span className="form-label">City</span>
                      <input type="text" className="form-input" required value={city} onChange={(e) => setCity(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label">State</span>
                      <input type="text" className="form-input" required value={state} onChange={(e) => setState(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label">Postal Code</span>
                      <input type="text" className="form-input" required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                    </div>
                  </div>

                  {addressSuccess && <p style={{ color: 'var(--alert-success)', fontSize: '11px' }}>{addressSuccess}</p>}

                  <button type="submit" className="btn-gold" style={{ alignSelf: 'flex-start', padding: '12px 25px' }}>
                    Register Address
                  </button>
                </form>
              </div>

            </div>
          )}

          {/* TAB 3: Account Info */}
          {activeTab === 'info' && (
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              padding: '30px'
            }}>
              <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '25px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                Account Information
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', fontSize: '13px' }}>
                <p><strong>Name Reference:</strong> {user.name}</p>
                <p><strong>Email Address:</strong> {user.email}</p>
                <p><strong>Registered Phone:</strong> {user.phone || 'Not configured'}</p>
                <p><strong>Access Authority Privilege:</strong> {user.role === 'admin' ? 'SYSTEM ADMINISTRATOR' : 'CUSTOMER PROFILE'}</p>
                <p><strong>Account Creation Timestamp:</strong> {user.createdAt ? new Date(user.createdAt).toDateString() : 'N/A'}</p>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* TRACKING TIMELINE MODAL SCREEN - HIGHLY DETAILED */}
      {selectedOrder && (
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
          zIndex: 150
        }}>
          <div className="glass-panel" style={{
            width: '650px',
            maxWidth: '95%',
            maxHeight: '90%',
            overflowY: 'auto',
            padding: '35px',
            border: '1px solid var(--border-color)'
          }}>
            
            {/* Modal Subheader */}
            <div className="flex justify-between align-center" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', marginBottom: '20px' }}>
              <div>
                <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px' }}>
                  Logistics Tracking Timeline
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Invoice: {selectedOrder.invoiceNumber}
                </p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '18px' }}
              >
                <i className="fa-solid fa-xmark hover-gold"></i>
              </button>
            </div>

            {/* PROGRESS BAR TIMELINE */}
            {selectedOrder.status !== 'cancelled' ? (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                position: 'relative',
                margin: '40px 0',
                padding: '0 20px'
              }} className="timeline-horizontal">
                
                {/* Visual Line connector */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  left: '30px',
                  right: '30px',
                  height: '2px',
                  backgroundColor: 'var(--border-color)',
                  zIndex: 1
                }}></div>

                <div style={{
                  position: 'absolute',
                  top: '15px',
                  left: '30px',
                  width: `${(getStatusStepInt(selectedOrder.status) === 1 ? 0 : (getStatusStepInt(selectedOrder.status) === 2 ? 0.33 : (getStatusStepInt(selectedOrder.status) === 3 ? 0.66 : 1))) * 100}%`,
                  height: '2px',
                  backgroundColor: 'var(--gold-primary)',
                  zIndex: 2,
                  transition: 'width 0.4s ease'
                }}></div>

                {/* Steps indicator codes */}
                {[
                  { step: 'ordered', label: 'Ordered', icon: 'fa-regular fa-clipboard' },
                  { step: 'shipped', label: 'Shipped', icon: 'fa-solid fa-truck-ramp-box' },
                  { step: 'out_for_delivery', label: 'Out for Delivery', icon: 'fa-solid fa-truck-shimmy' },
                  { step: 'delivered', label: 'Delivered', icon: 'fa-solid fa-house-circle-check' }
                ].map((st, index) => {
                  const stepIndex = index + 1;
                  const activeStepIndex = getStatusStepInt(selectedOrder.status);
                  const isDone = stepIndex <= activeStepIndex;

                  return (
                    <div key={st.step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 3 }} className="timeline-step">
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: isDone ? 'var(--gold-primary)' : 'var(--bg-secondary)',
                        color: isDone ? 'var(--black)' : 'var(--text-muted)',
                        border: isDone ? 'none' : '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px'
                      }}>
                        <i className={st.icon}></i>
                      </div>
                      <span style={{
                        fontSize: '10px',
                        fontFamily: 'var(--font-accent)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginTop: '8px',
                        color: isDone ? 'var(--text-primary)' : 'var(--text-muted)',
                        fontWeight: isDone ? 600 : 'normal'
                      }}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}

              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                backgroundColor: 'rgba(255, 69, 58, 0.05)',
                border: '1px solid var(--alert-danger)',
                padding: '15px',
                color: 'var(--alert-danger)',
                margin: '20px 0',
                fontSize: '12px'
              }}>
                <i className="fa-solid fa-ban" style={{ marginRight: '8px' }}></i>
                This order reference details has been Cancelled. Reverted stock coordinates correctly.
              </div>
            )}

            {/* Tracking logs steps list detail */}
            <div style={{ marginTop: '30px' }}>
              <h5 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>
                Tracking Milestone Updates
              </h5>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {selectedOrder.trackingHistory && selectedOrder.trackingHistory.map((tr, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    gap: '15px',
                    fontSize: '12.5px',
                    paddingLeft: '10px',
                    borderLeft: '2px solid var(--gold-primary)'
                  }}>
                    <div style={{ flexGrow: 1 }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{tr.status}</span>
                      <p style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{tr.description}</p>
                    </div>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      {new Date(tr.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CUSTOMER RETURNS INTERFACE (For Delivered order references) */}
            {selectedOrder.status === 'delivered' && (
              <div style={{
                marginTop: '40px',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '30px'
              }}>
                <h5 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>
                  7-Day Return / Exchange Center
                </h5>
                
                {selectedOrder.returnRequest && selectedOrder.returnRequest.status !== 'none' ? (
                  <div style={{
                    backgroundColor: 'rgba(212, 175, 55, 0.05)',
                    border: '1px dashed var(--gold-primary)',
                    padding: '15px',
                    fontSize: '12px'
                  }}>
                    <p><strong>Return Ticket Status:</strong> <span style={{ color: 'var(--gold-primary)', textTransform: 'uppercase', fontWeight: 700 }}>{selectedOrder.returnRequest.status}</span></p>
                    <p style={{ marginTop: '5px', color: 'var(--text-secondary)' }}><strong>Reason Code:</strong> "{selectedOrder.returnRequest.reason}"</p>
                    <p style={{ marginTop: '5px', fontSize: '10px', color: 'var(--text-muted)' }}>Ticket created on {new Date(selectedOrder.returnRequest.requestDate).toLocaleDateString()}</p>
                  </div>
                ) : (
                  <form onSubmit={handleReturnRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '9px' }}>Specify Return/Exchange Reason Code</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        required 
                        placeholder="e.g., Size runs slightly loose. Exchange for size S. / Color does not match lookbook..." 
                        value={returnReason} 
                        onChange={(e) => setReturnReason(e.target.value)} 
                      />
                    </div>
                    <button 
                      type="submit" 
                      className="btn-gold" 
                      style={{ padding: '10px 20px', alignSelf: 'flex-start', fontSize: '10px' }}
                      disabled={returnSubmitting}
                    >
                      {returnSubmitting ? 'Raising Ticket...' : 'Request Return / Exchange'}
                    </button>
                  </form>
                )}
              </div>
            )}

          </div>
        </div>
      )}

      {/* Styled inline components */}
      <style>{`
        .profile-tab-button {
          width: 100%;
          text-align: left;
          background-color: transparent;
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 12px 18px;
          cursor: pointer;
          font-family: var(--font-accent);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          transition: var(--transition-smooth);
        }
        .profile-tab-button.active, .profile-tab-button:hover {
          border-color: var(--gold-primary);
          color: var(--gold-primary);
          background-color: var(--bg-secondary);
        }
        @media(max-width: 900px) {
          .profile-layout-split {
            flex-direction: column !important;
          }
          .profile-tabs-sidebar {
            width: 100% !important;
          }
          .profile-tabs-sidebar div {
            flex-direction: row !important;
            flex-wrap: wrap;
          }
          .profile-tab-button {
            flex-grow: 1;
            text-align: center;
          }
          .timeline-horizontal {
            flex-direction: column !important;
            gap: 15px;
            align-items: flex-start !important;
            padding: 0 10px !important;
          }
          .timeline-horizontal div:first-child, .timeline-horizontal div:nth-child(2) {
            display: none !important; /* hide bars on mobile */
          }
          .timeline-step {
            flex-direction: row !important;
            gap: 15px;
          }
          .timeline-step span {
            margin-top: 0 !important;
          }
        }
        @media(max-width: 768px) {
          .addresses-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
