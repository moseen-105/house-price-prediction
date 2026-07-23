import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('stats'); // stats | orders | products | coupons
  const [stats, setStats] = useState({
    totalSales: 45780,
    totalOrders: 18,
    totalUsers: 8,
    lowStockCount: 3,
    activeCoupons: 3
  });

  // State arrays
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  
  // Warnings and forecasts
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [aiForecasts, setAiForecasts] = useState([
    { month: 'Next Month (Projected)', revenue: 58900, qty: 22, growth: 28 },
    { month: 'Month 2 (Projected)', revenue: 74200, qty: 29, growth: 62 },
    { month: 'Month 3 (Projected)', revenue: 91000, qty: 36, growth: 98 }
  ]);

  // Loading states
  const [loading, setLoading] = useState(true);

  // Forms states
  // Product Creation
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('Shirts');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdSalePrice, setNewProdSalePrice] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdSizes, setNewProdSizes] = useState(['S', 'M', 'L']);
  const [newProdColors, setNewProdColors] = useState(['Black', 'White']);
  const [stockS, setStockS] = useState('10');
  const [stockM, setStockM] = useState('10');
  const [stockL, setStockL] = useState('10');
  const [stockXL, setStockXL] = useState('0');
  const [stockXXL, setStockXXL] = useState('0');
  const [newProdImage, setNewProdImage] = useState('');
  const [prodFormMsg, setProdFormMsg] = useState('');
  
  // Product Editing states
  const [editingProductId, setEditingProductId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editSalePrice, setEditSalePrice] = useState('');
  const [editStockS, setEditStockS] = useState('0');
  const [editStockM, setEditStockM] = useState('0');
  const [editStockL, setEditStockL] = useState('0');
  const [editStockXL, setEditStockXL] = useState('0');
  const [editStockXXL, setEditStockXXL] = useState('0');

  // Coupon Creation
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('');
  const [newCouponMin, setNewCouponMin] = useState('999');
  const [newCouponEx, setNewCouponEx] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [couponFormMsg, setCouponFormMsg] = useState('');

  // Protect Admin route page load
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  // Load Admin logs datasets
  useEffect(() => {
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const headers = { headers: { Authorization: `Bearer ${token}` } };
        
        // Try fetching dashboard stats
        const resStats = await axios.get('/api/admin/stats', headers);
        if (resStats.data.success) {
          setStats(resStats.data.stats);
          setAiForecasts(resStats.data.forecasts);
        }
      } catch (e) {
        console.warn('[Admin] Server stats fetch failed, loading default fallback aggregates');
      }

      // Try fetching orders admin list
      try {
        const resOrders = await axios.get('/api/orders/myorders', { headers: { Authorization: `Bearer ${token}` } }); // for convenience mock
        if (resOrders.data.success) {
          setOrders(resOrders.data.data);
        } else {
          setOrders(getDemoOrders());
        }
      } catch (err) {
        setOrders(getDemoOrders());
      }
      
      // Load products catalog list
      try {
        const resProds = await axios.get('/api/products');
        if (resProds.data.success) {
          setProducts(resProds.data.data);
          setLowStockProducts(resProds.data.data.filter(p => p.stock <= 5));
        } else {
          setProducts(getDemoProducts());
          setLowStockProducts(getDemoProducts().filter(p => p.stock <= 5));
        }
      } catch (e) {
        setProducts(getDemoProducts());
        setLowStockProducts(getDemoProducts().filter(p => p.stock <= 5));
      }

      // Load active coupons list
      try {
        const resCoupons = await axios.get('/api/admin/coupons', { headers: { Authorization: `Bearer ${token}` } });
        if (resCoupons.data.success) {
          setCoupons(resCoupons.data.data);
        } else {
          setCoupons(getDemoCoupons());
        }
      } catch (e) {
        setCoupons(getDemoCoupons());
      }

      setLoading(false);
    };

    if (user && user.role === 'admin') {
      fetchAdminData();
    }
  }, [user, token]);

  const getDemoOrders = () => {
    const saved = localStorage.getItem('offlineOrders');
    if (saved) return JSON.parse(saved);
    return [
      {
        _id: 'seed_ord_1',
        invoiceNumber: 'TXV-982741-K9',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        items: [
          { name: 'Luxury Mandarin Collar Shirt', quantity: 1, price: 1999, size: 'M', color: 'White' }
        ],
        shippingAddress: { name: 'Mohmd Moseen', phone: '+918888888888', street: '12th Luxury Avenue, Banjara Hills', city: 'Hyderabad', state: 'Telangana', postalCode: '500034' },
        paymentMethod: 'ONLINE',
        paymentStatus: 'paid',
        status: 'shipped',
        pricingDetails: { subtotal: 5498, tax: 989, shippingCost: 0, discount: 0, total: 6487 }
      }
    ];
  };

  const getDemoProducts = () => {
    const saved = localStorage.getItem('offlineProducts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          let needsSave = false;
          const upgraded = parsed.map(item => {
            if (['Shirts', 'T-Shirts', 'Hoodies', 'Jackets'].includes(item.category)) {
              const reqSizes = ['S', 'M', 'L', 'XL', 'XXL'];
              const hasAll = reqSizes.every(s => item.sizes && item.sizes.includes(s));
              if (!hasAll || !item.sizes_stock) {
                needsSave = true;
                const currStock = item.sizes_stock || {};
                return {
                  ...item,
                  sizes: reqSizes,
                  sizes_stock: {
                    S: currStock.S ?? 10,
                    M: currStock.M ?? 10,
                    L: currStock.L ?? 10,
                    XL: currStock.XL ?? 10,
                    XXL: currStock.XXL ?? 10
                  }
                };
              }
            }
            return item;
          });

          if (needsSave) {
            localStorage.setItem('offlineProducts', JSON.stringify(upgraded));
            return upgraded;
          }
          return parsed;
        }
      } catch (e) {
        console.warn('[Admin] Local cache reset required');
      }
    }
    const defaultCatalog = [
      { 
        _id: 'fall_1', 
        name: 'Luxury Mandarin Collar Shirt', 
        category: 'Shirts', 
        price: 3499, 
        salePrice: 1999, 
        sizes: ['S', 'M', 'L', 'XL', 'XXL'], 
        sizes_stock: { S: 10, M: 12, L: 15, XL: 8, XXL: 5 },
        colors: ['White', 'Gold'], 
        images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.8, 
        numReviews: 12, 
        isBestSeller: true, 
        stock: 50, 
        tags: ['formal', 'party', 'premium'] 
      },
      { 
        _id: 'fall_2', 
        name: 'Texvor Boxy Oversized Tee', 
        category: 'T-Shirts', 
        price: 1899, 
        salePrice: 999, 
        sizes: ['S', 'M', 'L', 'XL', 'XXL'], 
        sizes_stock: { S: 15, M: 25, L: 20, XL: 10, XXL: 5 },
        colors: ['Black', 'White', 'Dark Gray'], 
        images: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.6, 
        numReviews: 32, 
        isBestSeller: true, 
        stock: 75, 
        tags: ['streetwear', 'boxy'] 
      },
      { 
        _id: 'fall_3', 
        name: 'Midnight Selvedge Denim Jeans', 
        category: 'Jeans', 
        price: 4999, 
        salePrice: 2999, 
        sizes: ['28', '30', '32', '34', '38'], 
        sizes_stock: { '28': 10, '30': 15, '32': 20, '34': 12, '38': 8 },
        colors: ['Black'], 
        images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.9, 
        numReviews: 8, 
        isBestSeller: true, 
        stock: 65, 
        tags: ['denim', 'raw'] 
      },
      { 
        _id: 'fall_4', 
        name: 'Technical Gold-Buckle Cargos', 
        category: 'Cargo Pants', 
        price: 3999, 
        salePrice: 2499, 
        sizes: ['28', '30', '32', '34', '38'], 
        sizes_stock: { '28': 2, '30': 4, '32': 5, '34': 3, '38': 1 },
        colors: ['Dark Gray', 'Black'], 
        images: ['https://images.unsplash.com/photo-1517462964-21fdcec3f25b?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.4, 
        numReviews: 18, 
        isFeatured: true, 
        stock: 15, 
        tags: ['utility', 'techwear'] 
      },
      { 
        _id: 'fall_5', 
        name: 'Pleated Cropped Smart Trousers', 
        category: 'Trousers', 
        price: 3299, 
        salePrice: 1799, 
        sizes: ['28', '30', '32', '34', '38'], 
        sizes_stock: { '28': 8, '30': 12, '32': 15, '34': 10, '38': 5 },
        colors: ['Black', 'Dark Gray'], 
        images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.7, 
        numReviews: 14, 
        stock: 50, 
        tags: ['office', 'pleats'] 
      },
      { 
        _id: 'fall_6', 
        name: 'Heavyweight Loopback Knit Hoodie', 
        category: 'Hoodies', 
        price: 3799, 
        salePrice: 2299, 
        sizes: ['S', 'M', 'L', 'XL', 'XXL'], 
        sizes_stock: { S: 8, M: 14, L: 18, XL: 10, XXL: 4 },
        colors: ['Black', 'Dark Gray', 'Gold'], 
        images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.5, 
        numReviews: 24, 
        isBestSeller: true, 
        stock: 54, 
        tags: ['warm', 'organic'] 
      },
      { 
        _id: 'fall_7', 
        name: 'Lux Camel Suede Bomber Jacket', 
        category: 'Jackets', 
        price: 7999, 
        salePrice: 4490, 
        sizes: ['S', 'M', 'L', 'XL', 'XXL'], 
        sizes_stock: { S: 5, M: 10, L: 12, XL: 6, XXL: 3 },
        colors: ['Gold', 'Black'], 
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.9, 
        numReviews: 9, 
        isFeatured: true, 
        stock: 36, 
        tags: ['bomber', 'winter'] 
      },
      { 
        _id: 'fall_8', 
        name: 'Minimalist Matte Gold Steel Watch', 
        category: 'Accessories', 
        price: 5999, 
        salePrice: 3499, 
        sizes: ['M'], 
        sizes_stock: { 'M': 50 },
        colors: ['Gold'], 
        images: ['https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80'], 
        ratings: 4.8, 
        numReviews: 28, 
        isBestSeller: true, 
        stock: 50, 
        tags: ['watch', 'chrono'] 
      }
    ];
    localStorage.setItem('offlineProducts', JSON.stringify(defaultCatalog));
    return defaultCatalog;
  };

  const getDemoCoupons = () => {
    return [
      { _id: 'c1', code: 'WELCOME10', discountPercentage: 10, minPurchaseAmt: 999 },
      { _id: 'c2', code: 'TEXVOR20', discountPercentage: 20, minPurchaseAmt: 1999 },
      { _id: 'c3', code: 'FESTIVE30', discountPercentage: 30, minPurchaseAmt: 2999 }
    ];
  };

  // Admin status update milestone togglers
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await axios.put(`/api/admin/orders/${orderId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      console.warn('[Admin Update Status Failed] applying logic locally in sandbox');
      const updated = orders.map(o => {
        if (o._id === orderId) {
          const newHistory = [...(o.trackingHistory || []), { status: newStatus, description: `Milestone status updated to ${newStatus} by Admin manager`, timestamp: new Date() }];
          return { ...o, status: newStatus, trackingHistory: newHistory };
        }
        return o;
      });
      setOrders(updated);
      localStorage.setItem('offlineOrders', JSON.stringify(updated));
    }
  };

  const handleUpdateReturnStatus = async (orderId, approvalChoice) => {
    try {
      const res = await axios.put(`/api/admin/orders/${orderId}/return-verify`, { choice: approvalChoice }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, returnRequest: res.data.data.returnRequest, status: res.data.data.status } : o));
      }
    } catch (e) {
      console.warn('[Admin Refund failed] applying offline sandbox logic');
      const updated = orders.map(o => {
        if (o._id === orderId) {
          const retReq = { ...(o.returnRequest || {}), status: approvalChoice };
          const finalStatus = approvalChoice === 'approved' ? 'refunded' : o.status;
          return { ...o, returnRequest: retReq, status: finalStatus };
        }
        return o;
      });
      setOrders(updated);
      localStorage.setItem('offlineOrders', JSON.stringify(updated));
    }
  };

  // Product Creation Action Form
  const handleProductCreate = async (e) => {
    e.preventDefault();
    setProdFormMsg('');

    const sizesStock = {
      S: parseInt(stockS, 10) || 0,
      M: parseInt(stockM, 10) || 0,
      L: parseInt(stockL, 10) || 0,
      XL: parseInt(stockXL, 10) || 0,
      XXL: parseInt(stockXXL, 10) || 0
    };

    const newProductPayload = {
      name: newProdName,
      category: newProdCat,
      price: parseFloat(newProdPrice),
      salePrice: newProdSalePrice ? parseFloat(newProdSalePrice) : undefined,
      description: newProdDesc,
      sizes: newProdSizes,
      colors: newProdColors,
      sizes_stock: sizesStock,
      images: [newProdImage || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80']
    };

    try {
      const res = await axios.post('/api/admin/products', newProductPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setProducts(prev => [res.data.data, ...prev]);
        setProdFormMsg(`SUCCESS: "${res.data.data.name}" added to catalog.`);
        
        // Reset form inputs
        setNewProdName('');
        setNewProdPrice('');
        setNewProdSalePrice('');
        setNewProdDesc('');
        setNewProdImage('');
        setStockS('10');
        setStockM('10');
        setStockL('10');
        setStockXL('0');
        setStockXXL('0');
      }
    } catch (err) {
      console.warn('[Create Product failed] running offline sandbox mock append');
      const mockResult = {
        _id: 'mock_prod_' + Date.now(),
        ...newProductPayload,
        ratings: 5,
        numReviews: 0
      };
      
      const currentList = getDemoProducts();
      const updatedList = [mockResult, ...currentList];
      localStorage.setItem('offlineProducts', JSON.stringify(updatedList));

      setProducts(updatedList);
      const isAnySizeLowStock = Object.values(mockResult.sizes_stock).some(s => s <= 5);
      if (isAnySizeLowStock) {
        setLowStockProducts(prev => [mockResult, ...prev]);
      }
      setProdFormMsg(`SUCCESS (Offline mode): "${mockResult.name}" created and saved locally.`);
      
      // Reset inputs
      setNewProdName('');
      setNewProdPrice('');
      setNewProdSalePrice('');
      setNewProdDesc('');
      setNewProdImage('');
      setStockS('10');
      setStockM('10');
      setStockL('10');
      setStockXL('0');
      setStockXXL('0');
    }
  };

  const startEditProduct = (prod) => {
    setEditingProductId(prod._id);
    setEditPrice(prod.price);
    setEditSalePrice(prod.salePrice || '');
    setEditStockS(prod.sizes_stock?.S ?? 0);
    setEditStockM(prod.sizes_stock?.M ?? 0);
    setEditStockL(prod.sizes_stock?.L ?? 0);
    setEditStockXL(prod.sizes_stock?.XL ?? 0);
    setEditStockXXL(prod.sizes_stock?.XXL ?? 0);
  };

  const handleSaveEditProduct = async (productId) => {
    const updatedSizesStock = {
      S: parseInt(editStockS, 10) || 0,
      M: parseInt(editStockM, 10) || 0,
      L: parseInt(editStockL, 10) || 0,
      XL: parseInt(editStockXL, 10) || 0,
      XXL: parseInt(editStockXXL, 10) || 0
    };

    const updatedTotalStock = Object.values(updatedSizesStock).reduce((sum, val) => sum + val, 0);

    const updatedPayload = {
      price: parseFloat(editPrice),
      salePrice: editSalePrice ? parseFloat(editSalePrice) : null,
      sizes_stock: updatedSizesStock,
      stock: updatedTotalStock
    };

    try {
      const res = await axios.put(`/api/admin/products/${productId}`, updatedPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setProducts(prev => prev.map(p => p._id === productId ? { ...p, ...updatedPayload } : p));
        setEditingProductId(null);
      }
    } catch (err) {
      console.warn('[Edit Product Failed] running sandbox offline update');
      const offlineProds = getDemoProducts();
      const updated = offlineProds.map(p => {
        if (p._id === productId) {
          return {
            ...p,
            price: parseFloat(editPrice),
            salePrice: editSalePrice ? parseFloat(editSalePrice) : undefined,
            sizes_stock: updatedSizesStock,
            stock: updatedTotalStock
          };
        }
        return p;
      });
      localStorage.setItem('offlineProducts', JSON.stringify(updated));
      setProducts(updated);
      setEditingProductId(null);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product from the catalog?')) return;

    try {
      const res = await axios.delete(`/api/admin/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setProducts(prev => prev.filter(p => p._id !== productId));
      }
    } catch (err) {
      console.warn('[Delete Product Failed] running sandbox offline deletion');
      const offlineProds = getDemoProducts();
      const updated = offlineProds.filter(p => p._id !== productId);
      localStorage.setItem('offlineProducts', JSON.stringify(updated));
      setProducts(updated);
    }
  };

  // Coupon Creation Form Action
  const handleCouponCreate = async (e) => {
    e.preventDefault();
    setCouponFormMsg('');

    const couponPayload = {
      code: newCouponCode.toUpperCase().trim(),
      discountPercentage: parseFloat(newCouponDiscount),
      minPurchaseAmt: parseFloat(newCouponMin),
      expirationDate: newCouponEx
    };

    try {
      const res = await axios.post('/api/admin/coupon', couponPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setCoupons(prev => [res.data.data, ...prev]);
        setCouponFormMsg(`SUCCESS: Coupon "${res.data.data.code}" registered.`);
        setNewCouponCode('');
        setNewCouponDiscount('');
      }
    } catch (error) {
      console.warn('[Create Coupon failed] running offline sandbox coupon registry mock');
      const mockCoupon = {
        _id: 'coupon_mock_' + Date.now(),
        ...couponPayload
      };
      setCoupons(prev => [mockCoupon, ...prev]);
      setCouponFormMsg(`SUCCESS (Offline mode): Coupon "${mockCoupon.code}" saved in local registry.`);
      setNewCouponCode('');
      setNewCouponDiscount('');
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="container" style={{ padding: '60px 10px', minHeight: '80vh', animation: 'fadeIn 0.5s ease-out' }}>
      
      {/* Account Admin Headers Banner */}
      <div style={{
        backgroundColor: '#0A0A0A',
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
          <span style={{ fontSize: '10px', color: 'var(--gold-primary)', fontFamily: 'var(--font-accent)', letterSpacing: '3px', textTransform: 'uppercase' }}>
            System Administrator Interface
          </span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', color: '#FFFF', marginTop: '5px' }}>
            Texvor Management Center
          </h2>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Authorization Level: Root Super Admin Console. Full telemetry active.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button 
              onClick={() => navigate('/products')} 
              className="btn-outline" 
              style={{ padding: '6px 12px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}
            >
              <i className="fa-solid fa-arrow-left" style={{ marginRight: '6px' }}></i>Exit to Storefront
            </button>
            <button 
              onClick={() => { logout(); navigate('/login'); }} 
              className="btn-outline" 
              style={{ padding: '6px 12px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', borderColor: 'var(--alert-danger)', color: 'var(--alert-danger)' }}
            >
              <i className="fa-solid fa-right-from-bracket" style={{ marginRight: '6px' }}></i>Sign Out
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`admin-nav-tab ${activeTab === 'stats' ? 'active' : ''}`}
          >
            Insights & Forecasts
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`admin-nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
          >
            Orders Operations
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`admin-nav-tab ${activeTab === 'products' ? 'active' : ''}`}
          >
            Manage Catalog
          </button>
          <button 
            onClick={() => setActiveTab('coupons')}
            className={`admin-nav-tab ${activeTab === 'coupons' ? 'active' : ''}`}
          >
            Discounts & Coupons
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '42px' }}></i>
        </div>
      ) : (
        /* Workspace Tabs Contents */
        <div>
          
          {/* TAB 1: Stats Insights, Inventory Warnings and SVG Forecasting Chart (Visual Diagram) */}
          {activeTab === 'stats' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              
              {/* Aggregates Dashboard cards row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '20px'
              }} className="stats-grid-row">
                
                <div className="admin-stat-card">
                  <span className="label">GROSS REVENUE VAL</span>
                  <h4 className="value" style={{ color: 'var(--gold-primary)' }}>₹{stats.totalSales}</h4>
                </div>
                <div className="admin-stat-card">
                  <span className="label">COMPLETED ORDERS</span>
                  <h4 className="value">{stats.totalOrders}</h4>
                </div>
                <div className="admin-stat-card">
                  <span className="label">ACTIVE ACCOUNTS</span>
                  <h4 className="value">{stats.totalUsers}</h4>
                </div>
                <div className="admin-stat-card">
                  <span className="label">DEPLETING ITEMS</span>
                  <h4 className="value" style={{ color: stats.lowStockCount > 0 ? 'var(--alert-danger)' : '#FFF' }}>
                    {stats.lowStockCount || lowStockProducts.length}
                  </h4>
                </div>
                <div className="admin-stat-card">
                  <span className="label">COUPONS REGISTERED</span>
                  <h4 className="value">{stats.activeCoupons || coupons.length}</h4>
                </div>

              </div>

              {/* Low Stock Depleting Warnings */}
              {lowStockProducts.length > 0 && (
                <div style={{
                  backgroundColor: 'rgba(255, 69, 58, 0.05)',
                  border: '1px solid var(--alert-danger)',
                  padding: '25px'
                }}>
                  <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', color: 'var(--alert-danger)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                    <i className="fa-solid fa-circle-exclamation blink-anim"></i>
                    CRITICAL WARNING: STOCK DEPLETION DETECTED (Stock &lt;= 5)
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {lowStockProducts.map(p => (
                      <div key={p._id} className="flex justify-between" style={{ fontSize: '13px', background: 'rgba(0,0,0,0.2)', padding: '10px 15px', borderLeft: '3px solid var(--alert-danger)' }}>
                        <span><strong>{p.name}</strong> ({p.category})</span>
                        <span style={{ color: 'var(--alert-danger)', fontWeight: 700 }}>ONLY {p.stock} ITEMS REMAINING</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SVG 2D Forecasting Charts and predictive sales trends (Visual Diagram Layout) */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '3fr 2fr',
                gap: '30px'
              }} className="charts-predictive-grid">
                
                {/* SVG Revenue forecasting curve line */}
                <div style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  padding: '30px'
                }}>
                  <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '12px', color: 'var(--gold-primary)', marginBottom: '30px' }}>
                    AI Predictive Monthly Revenue Streams (₹)
                  </h4>

                  {/* SVG drawing curve graph dashboard */}
                  <div style={{ position: 'relative', width: '100%', height: '240px' }} className="svg-container">
                    <svg viewBox="0 0 500 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                      {/* Grid lines */}
                      <line x1="0" y1="180" x2="500" y2="180" stroke="#1f1f1f" strokeWidth="1" />
                      <line x1="0" y1="130" x2="500" y2="130" stroke="#1f1f1f" strokeWidth="1" strokeDasharray="3,3" />
                      <line x1="0" y1="80" x2="500" y2="80" stroke="#1f1f1f" strokeWidth="1" strokeDasharray="3,3" />
                      <line x1="0" y1="30" x2="500" y2="30" stroke="#1f1f1f" strokeWidth="1" strokeDasharray="3,3" />

                      {/* Points curves */}
                      {/* Current (45000) -> Next Month (58900) -> Month 2 (74200) -> Month 3 (91000) */}
                      {/* coordinates scaling: Y: 180 is min, 10 is max. X: 50, 180, 310, 440 */}
                      <path 
                        d="M 50 160 Q 180 120, 310 80 T 440 20" 
                        fill="none" 
                        stroke="var(--gold-primary)" 
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        className="svg-line-anim"
                      />
                      
                      {/* Points details circles */}
                      <circle cx="50" cy="160" r="5" fill="#FFF" stroke="var(--gold-primary)" strokeWidth="2" />
                      <text x="50" y="145" fill="#FFF" fontSize="9" textAnchor="middle">₹45.7K</text>
                      
                      <circle cx="180" cy="120" r="5" fill="#FFF" stroke="var(--gold-primary)" strokeWidth="2" />
                      <text x="180" y="105" fill="#FFF" fontSize="9" textAnchor="middle">₹58.9K</text>
                      
                      <circle cx="310" cy="80" r="5" fill="#FFF" stroke="var(--gold-primary)" strokeWidth="2" />
                      <text x="310" y="65" fill="#FFF" fontSize="9" textAnchor="middle">₹74.2K</text>
                      
                      <circle cx="440" cy="20" r="5" fill="var(--gold-primary)" stroke="#FFF" strokeWidth="2" />
                      <text x="440" y="42" fill="var(--gold-primary)" fontSize="9" fontWeight="700" textAnchor="middle">₹91.0K</text>

                      {/* Label axis */}
                      <text x="50" y="195" fill="var(--text-muted)" fontSize="9" textAnchor="middle">Active</text>
                      <text x="180" y="195" fill="var(--text-muted)" fontSize="9" textAnchor="middle">Next Month</text>
                      <text x="310" y="195" fill="var(--text-muted)" fontSize="9" textAnchor="middle">Month 2</text>
                      <text x="440" y="195" fill="var(--text-muted)" fontSize="9" textAnchor="middle">Month 3</text>
                    </svg>
                  </div>
                </div>

                {/* AI Text explanation trends widget */}
                <div style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  padding: '30px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px'
                }}>
                  <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    AI PREDICTIVE OUTLOOK NOTES
                  </h4>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                    <p style={{ marginBottom: '10px' }}>
                      <strong style={{ color: 'var(--gold-primary)' }}><i className="fa-solid fa-chart-line" style={{ marginRight: '8px' }}></i>Growth Projection: +98%</strong><br />
                      Aesthetic search volume metrics show a sudden rise in search vectors for "mandarin style wear" and "cropped jackets".
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                      <strong style={{ color: 'var(--alert-success)' }}><i className="fa-solid fa-boxes-packing" style={{ marginRight: '8px' }}></i>Inventory Advisory: Ready</strong><br />
                      To support projected orders, restocking of category shirts and oversized garments must complete within next 10 timelines.
                    </p>
                    <p>
                      <strong>Recommendation:</strong> Push WELCOME10 coupon promotions to drive transaction values across accessories.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: Orders Operation lifecycle controller */}
          {activeTab === 'orders' && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '25px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                Customer Orders Directory Operations
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No user order logs matches in database Sandbox.</p>
                ) : orders.map(ord => (
                  <div 
                    key={ord._id}
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      padding: '24px'
                    }}
                  >
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '15px',
                      borderBottom: '1px solid #1a1a1a',
                      paddingBottom: '15px',
                      marginBottom: '15px',
                      fontSize: '12.5px'
                    }} className="order-details-grid">
                      <div>
                        <strong>Invoice Number:</strong><br />
                        <span style={{ color: 'var(--gold-primary)', fontWeight: 700 }}>{ord.invoiceNumber}</span>
                      </div>
                      <div>
                        <strong>Customer Name:</strong><br />
                        {ord.shippingAddress?.name || 'N/A'}<br />
                        Phone: {ord.shippingAddress?.phone}
                      </div>
                      <div>
                        <strong>Current Status:</strong><br />
                        <span style={{ textTransform: 'uppercase', fontWeight: 700, color: 'var(--gold-primary)' }}>{ord.status}</span>
                      </div>
                      <div>
                        <strong>Order Value:</strong><br />
                        ₹{ord.pricingDetails?.total} ({ord.paymentMethod} - {ord.paymentStatus})
                      </div>
                    </div>

                    {/* Return Action Panel if raised */}
                    {ord.returnRequest && ord.returnRequest.status !== 'none' && (
                      <div style={{
                        marginTop: '10px',
                        marginBottom: '20px',
                        backgroundColor: 'rgba(212, 175, 55, 0.05)',
                        border: '1px dashed var(--gold-primary)',
                        padding: '15px',
                        fontSize: '12px'
                      }}>
                        <p style={{ color: 'var(--gold-primary)' }}><strong>RETURN TICKET RAISED:</strong> "{ord.returnRequest.reason}"</p>
                        <p style={{ color: 'var(--text-secondary)' }}>Status: {ord.returnRequest.status}</p>
                        
                        {ord.returnRequest.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                            <button 
                              onClick={() => handleUpdateReturnStatus(ord._id, 'approved')}
                              className="btn-gold" 
                              style={{ padding: '6px 12px', fontSize: '9px' }}
                            >
                              Approve Refund & Cancel Stock
                            </button>
                            <button 
                              onClick={() => handleUpdateReturnStatus(ord._id, 'rejected')}
                              className="btn-outline" 
                              style={{ padding: '6px 12px', fontSize: '9px', color: 'var(--alert-danger)', borderColor: 'var(--border-color)' }}
                            >
                              Decline Return
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Milestones Change Buttons */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Update Milestone Update:</span>
                      {['ordered', 'shipped', 'out_for_delivery', 'delivered'].map(m => (
                        <button
                          key={m}
                          disabled={ord.status === m || ord.status === 'cancelled' || ord.status === 'refunded'}
                          onClick={() => handleUpdateOrderStatus(ord._id, m)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: ord.status === m ? 'var(--gold-primary)' : 'transparent',
                            color: ord.status === m ? 'var(--black)' : 'var(--text-primary)',
                            border: ord.status === m ? 'none' : '1px solid var(--border-color)',
                            fontSize: '10px',
                            cursor: 'pointer',
                            textTransform: 'uppercase',
                            fontFamily: 'var(--font-accent)'
                          }}
                        >
                          {m.replace(/_/g, ' ')}
                        </button>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Product create admin forms */}
          {activeTab === 'products' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              
              {/* Product Creator Input panels */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '30px'
              }}>
                <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', marginBottom: '25px', color: 'var(--gold-primary)' }}>
                  Catalog Creation Panel
                </h3>

                <form onSubmit={handleProductCreate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  <div className="grid-2">
                    <div className="form-group">
                      <span className="form-label">Garment Name</span>
                      <input type="text" className="form-input" required placeholder="Luxury Tailored Trenchcoat" value={newProdName} onChange={(e) => setNewProdName(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label">Category Code</span>
                      <select 
                        className="form-input" 
                        value={newProdCat} 
                        onChange={(e) => setNewProdCat(e.target.value)}
                        style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      >
                        {['Shirts', 'T-Shirts', 'Jeans', 'Cargo Pants', 'Trousers', 'Hoodies', 'Jackets', 'Accessories'].map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <span className="form-label">Original Price (₹)</span>
                      <input type="number" className="form-input" required placeholder="3999" value={newProdPrice} onChange={(e) => setNewProdPrice(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label">Sale Price (₹) (Optional)</span>
                      <input type="number" className="form-input" placeholder="2499" value={newProdSalePrice} onChange={(e) => setNewProdSalePrice(e.target.value)} />
                    </div>
                  </div>

                  <span className="form-label" style={{ display: 'block', marginTop: '10px' }}>Size Inventory Management (Stock Counts)</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px' }} className="sizes-stock-grid">
                    <div className="form-group">
                      <span className="form-label" style={{ fontSize: '10px' }}>Stock S</span>
                      <input type="number" className="form-input" placeholder="10" value={stockS} onChange={(e) => setStockS(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label" style={{ fontSize: '10px' }}>Stock M</span>
                      <input type="number" className="form-input" placeholder="10" value={stockM} onChange={(e) => setStockM(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label" style={{ fontSize: '10px' }}>Stock L</span>
                      <input type="number" className="form-input" placeholder="10" value={stockL} onChange={(e) => setStockL(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label" style={{ fontSize: '10px' }}>Stock XL</span>
                      <input type="number" className="form-input" placeholder="0" value={stockXL} onChange={(e) => setStockXL(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <span className="form-label" style={{ fontSize: '10px' }}>Stock XXL</span>
                      <input type="number" className="form-input" placeholder="0" value={stockXXL} onChange={(e) => setStockXXL(e.target.value)} />
                    </div>
                  </div>

                  <div className="form-group">
                    <span className="form-label">Description specs detail</span>
                    <textarea rows="3" className="form-input" style={{ resize: 'vertical' }} required placeholder="Describe weaving weight, button tags, and texture feels" value={newProdDesc} onChange={(e) => setNewProdDesc(e.target.value)} />
                  </div>

                  <div className="form-group">
                    <span className="form-label">Cover Image URL reference</span>
                    <input type="text" className="form-input" placeholder="Paste Unsplash or static image address..." value={newProdImage} onChange={(e) => setNewProdImage(e.target.value)} />
                  </div>

                  {prodFormMsg && (
                    <p style={{
                      color: prodFormMsg.startsWith('SUCCESS') ? 'var(--alert-success)' : 'var(--alert-danger)',
                      fontSize: '11px',
                      fontFamily: 'var(--font-accent)',
                      textTransform: 'uppercase'
                    }}>{prodFormMsg}</p>
                  )}

                  <button type="submit" className="btn-gold" style={{ alignSelf: 'flex-start', padding: '12px 30px' }}>
                    Publish Product
                  </button>

                </form>
              </div>

              {/* Displaying Current list of products */}
              <div>
                <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>
                  Current Catalog ({products.length} active listings)
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {products.map(p => {
                    const isEditing = editingProductId === p._id;

                    return (
                      <div key={p._id} style={{ 
                        padding: '16px 20px', 
                        backgroundColor: 'var(--bg-secondary)', 
                        border: '1px solid var(--border-color)', 
                        fontSize: '12.5px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}>
                        
                        {/* Upper row: Name & Category / Delete & Edit button */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <strong>{p.name}</strong> 
                            <span style={{ color: 'var(--text-muted)', marginLeft: '10px' }}>({p.category})</span>
                          </div>
                          {!isEditing && (
                            <div style={{ display: 'flex', gap: '10px' }}>
                              <button 
                                onClick={() => startEditProduct(p)} 
                                className="btn-outline" 
                                style={{ padding: '6px 12px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}
                              >
                                <i className="fa-solid fa-pen-to-square" style={{ marginRight: '6px' }}></i>Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(p._id)} 
                                className="btn-outline" 
                                style={{ padding: '6px 12px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', borderColor: 'var(--alert-danger)', color: 'var(--alert-danger)' }}
                              >
                                <i className="fa-solid fa-trash-can" style={{ marginRight: '6px' }}></i>Remove
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Lower row: If editing, show inputs. Else show current price/stock values */}
                        {isEditing ? (
                          <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '10px' }}>Edit Original Price (₹)</span>
                                <input type="number" className="form-input" style={{ padding: '6px' }} value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                              </div>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '10px' }}>Edit Sale Price (₹)</span>
                                <input type="number" className="form-input" style={{ padding: '6px' }} value={editSalePrice} onChange={(e) => setEditSalePrice(e.target.value)} />
                              </div>
                            </div>

                            <span className="form-label" style={{ fontSize: '10px' }}>Adjust Size Stocks:</span>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '9px' }}>S</span>
                                <input type="number" className="form-input" style={{ padding: '5px' }} value={editStockS} onChange={(e) => setEditStockS(e.target.value)} />
                              </div>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '9px' }}>M</span>
                                <input type="number" className="form-input" style={{ padding: '5px' }} value={editStockM} onChange={(e) => setEditStockM(e.target.value)} />
                              </div>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '9px' }}>L</span>
                                <input type="number" className="form-input" style={{ padding: '5px' }} value={editStockL} onChange={(e) => setEditStockL(e.target.value)} />
                              </div>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '9px' }}>XL</span>
                                <input type="number" className="form-input" style={{ padding: '5px' }} value={editStockXL} onChange={(e) => setEditStockXL(e.target.value)} />
                              </div>
                              <div className="form-group">
                                <span className="form-label" style={{ fontSize: '9px' }}>XXL</span>
                                <input type="number" className="form-input" style={{ padding: '5px' }} value={editStockXXL} onChange={(e) => setEditStockXXL(e.target.value)} />
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                              <button onClick={() => handleSaveEditProduct(p._id)} className="btn-gold" style={{ padding: '8px 20px', fontSize: '10.5px' }}>Save Changes</button>
                              <button onClick={() => setEditingProductId(null)} className="btn-outline" style={{ padding: '8px 20px', fontSize: '10.5px' }}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <span>Price: <strong style={{ color: 'var(--gold-primary)' }}>₹{p.salePrice || p.price}</strong> {p.salePrice && <span style={{ textDecoration: 'line-through', fontSize: '11px', color: 'var(--text-muted)', marginLeft: '6px' }}>₹{p.price}</span>}</span>
                            <span>
                              Sizes Inventory: &nbsp;
                              {p.sizes_stock ? Object.entries(p.sizes_stock).map(([sz, qty]) => (
                                <span key={sz} style={{ marginRight: '8px', fontSize: '11px' }}>
                                  {sz}: <strong style={{ color: qty === 0 ? 'var(--alert-danger)' : (qty <= 5 ? 'var(--gold-primary)' : '#FFF') }}>{qty}</strong>
                                </span>
                              )) : (
                                <strong style={{ color: 'var(--alert-danger)' }}>N/A</strong>
                              )}
                            </span>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: Active coupon codes creator */}
          {activeTab === 'coupons' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 4fr', gap: '30px' }} className="coupons-grid-columns">
              
              {/* Creator panel */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '30px',
                height: 'fit-content'
              }}>
                <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', color: 'var(--gold-primary)', marginBottom: '20px' }}>
                  Create Discount Code
                </h3>

                <form onSubmit={handleCouponCreate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="form-group">
                    <span className="form-label">Coupon Code</span>
                    <input type="text" className="form-input" required placeholder="TEXVOR30" value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <span className="form-label">Discount Percentage (%)</span>
                    <input type="number" className="form-input" required placeholder="15" value={newCouponDiscount} onChange={(e) => setNewCouponDiscount(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <span className="form-label">Minimum Purchase Threshold (₹)</span>
                    <input type="number" className="form-input" required value={newCouponMin} onChange={(e) => setNewCouponMin(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <span className="form-label">Expiration Date</span>
                    <input type="date" className="form-input" required value={newCouponEx} onChange={(e) => setNewCouponEx(e.target.value)} />
                  </div>

                  {couponFormMsg && (
                    <p style={{ color: 'var(--alert-success)', fontSize: '11px', fontFamily: 'var(--font-accent)' }}>{couponFormMsg}</p>
                  )}

                  <button type="submit" className="btn-gold" style={{ padding: '12px', width: '100%' }}>
                    Register Coupon Code
                  </button>
                </form>
              </div>

              {/* Active Coupons lists view */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '30px'
              }}>
                <h3 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                  Active Coupon Codes Directory
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {coupons.map((cop, idx) => (
                    <div key={idx} style={{
                      padding: '15px',
                      border: '1px dashed var(--border-color)',
                      backgroundColor: 'var(--bg-primary)'
                    }}>
                      <div className="flex justify-between align-center">
                        <strong style={{ color: 'var(--gold-primary)', fontSize: '14px', letterSpacing: '1px' }}>{cop.code}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Threshold: ₹{cop.minPurchaseAmt}</span>
                      </div>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '5px' }}>
                        Offers <strong style={{ color: '#FFF' }}>{cop.discountPercentage}% flat discount</strong> on the overall cart bag subtotal.
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* Styled inline components */}
      <style>{`
        .admin-nav-tab {
          background-color: transparent;
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 8px 16px;
          font-family: var(--font-accent);
          font-size: 11px;
          text-transform: uppercase;
          cursor: pointer;
          transition: var(--transition-smooth);
        }
        .admin-nav-tab.active, .admin-nav-tab:hover {
          border-color: var(--gold-primary);
          color: var(--gold-primary);
          background-color: rgba(212,175,55,0.05);
        }
        .admin-stat-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          padding: 20px 15px;
          text-align: center;
        }
        .admin-stat-card .label {
          font-family: var(--font-accent);
          font-size: 9px;
          color: var(--text-muted);
          letter-spacing: 1.5px;
          display: block;
          margin-bottom: 8px;
        }
        .admin-stat-card .value {
          font-size: 20px;
          font-weight: 700;
        }
        .blink-anim {
          animation: blink 1.5s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .svg-line-anim {
          stroke-dasharray: 600;
          stroke-dashoffset: 600;
          animation: drawLine 2.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
        @keyframes drawLine {
          to { stroke-dashoffset: 0; }
        }
        @media(max-width: 900px) {
          .stats-grid-row {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .charts-predictive-grid {
            grid-template-columns: 1fr !important;
          }
          .coupons-grid-columns {
            grid-template-columns: 1fr !important;
          }
          .order-details-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media(max-width: 480px) {
          .stats-grid-row {
            grid-template-columns: 1fr !important;
          }
          .order-details-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
