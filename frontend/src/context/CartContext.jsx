import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user, token, isOfflineMode } = useAuth();
  
  // Initialize cart from local storage
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Initialize wishlist from local storage
  const [wishlistItems, setWishlistItems] = useState(() => {
    const savedWish = localStorage.getItem('wishlist');
    return savedWish ? JSON.parse(savedWish) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  // Save changes to local storage whenever cart or wishlist mutates
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  // Load wishlist from database if authenticated and online
  useEffect(() => {
    const fetchWishlistAndSync = async () => {
      if (user && !isOfflineMode && token) {
        try {
          const res = await axios.get('/api/auth/profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.data.success && res.data.data.wishlist) {
            // Merge with local wishlist
            const dbWishlist = res.data.data.wishlist.map(w => typeof w === 'object' ? w._id : w);
            setWishlistItems(prev => {
              const combined = [...new Set([...prev, ...dbWishlist])];
              return combined;
            });
          }
        } catch (e) {
          console.warn('[CartContext] Failed syncing user details, ignoring');
        }
      }
    };
    fetchWishlistAndSync();
  }, [user, token, isOfflineMode]);

  // Cart operations
  const addToCart = (product, quantity = 1, size = 'M', color = 'Black') => {
    const sizeStockMap = product.sizes_stock || {};
    const availableStock = sizeStockMap[size] !== undefined ? sizeStockMap[size] : (product.stock || 0);

    let existingQty = 0;
    const existingItem = cartItems.find(item => 
      item._id === product._id && item.size === size && item.color === color
    );
    if (existingItem) {
      existingQty = existingItem.quantity;
    }

    if (existingQty + quantity > availableStock) {
      alert(`Only ${availableStock} items are available in stock.`);
      return false;
    }

    setCartItems(prevItems => {
      const existing = prevItems.find(item => 
        item._id === product._id && item.size === size && item.color === color
      );
      
      const price = product.salePrice || product.price;

      if (existing) {
        return prevItems.map(item => 
          (item._id === product._id && item.size === size && item.color === color)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      return [...prevItems, {
        _id: product._id,
        name: product.name,
        price: price,
        image: product.images[0],
        size,
        color,
        quantity,
        category: product.category,
        maxStock: availableStock,
        sizes_stock: product.sizes_stock
      }];
    });
    return true;
  };

  const updateQuantity = (productId, size, color, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }

    const item = cartItems.find(i => i._id === productId && i.size === size && i.color === color);
    if (!item) return;

    const sizeStockMap = item.sizes_stock || {};
    const availableStock = sizeStockMap[size] !== undefined ? sizeStockMap[size] : (item.maxStock || 0);

    if (quantity > availableStock) {
      alert(`Only ${availableStock} items are available in stock.`);
      return;
    }

    setCartItems(prev => prev.map(item => 
      (item._id === productId && item.size === size && item.color === color)
        ? { ...item, quantity }
        : item
    ));
  };

  const removeFromCart = (productId, size, color) => {
    setCartItems(prev => prev.filter(item => 
      !(item._id === productId && item.size === size && item.color === color)
    ));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    setCouponError('');
  };

  // Wishlist operations
  const toggleWishlist = (productId) => {
    setWishlistItems(prev => {
      const isWishlisted = prev.includes(productId);
      if (isWishlisted) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });

    // In a real online scenario we could trigger backend patch, but offline local sync handles this perfectly.
  };

  // Apply Coupon code
  const applyCoupon = async (code) => {
    setCouponError('');
    if (!code) return { success: false, message: 'Code is required' };
    
    const subtotal = getSubtotal();
    
    // Offline / Fallback verification
    const offlineCoupons = {
      'WELCOME10': { code: 'WELCOME10', discountPercentage: 10, minPurchaseAmt: 999 },
      'TEXVOR20': { code: 'TEXVOR20', discountPercentage: 20, minPurchaseAmt: 1999, maxDiscountAmt: 500 },
      'FESTIVE30': { code: 'FESTIVE30', discountPercentage: 30, minPurchaseAmt: 2999, maxDiscountAmt: 1000 }
    };

    if (isOfflineMode || !token) {
      const coupon = offlineCoupons[code.toUpperCase()];
      if (!coupon) {
        setCouponError('Invalid or expired coupon code');
        return { success: false, message: 'Invalid or expired code' };
      }
      if (subtotal < coupon.minPurchaseAmt) {
        const err = `Min purchase value of ₹${coupon.minPurchaseAmt} required.`;
        setCouponError(err);
        return { success: false, message: err };
      }
      
      let discount = (subtotal * coupon.discountPercentage) / 100;
      if (coupon.maxDiscountAmt && discount > coupon.maxDiscountAmt) {
        discount = coupon.maxDiscountAmt;
      }
      
      const cp = {
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,
        discountAmount: Math.round(discount)
      };
      setAppliedCoupon(cp);
      return { success: true, data: cp };
    }

    try {
      const res = await axios.post('/api/coupons/validate', 
        { code, subtotal },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setAppliedCoupon(res.data.data);
        return { success: true };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Server error applying coupon code';
      setCouponError(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  // Calculations
  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const getDiscountAmount = () => {
    if (!appliedCoupon) return 0;
    const subtotal = getSubtotal();
    let discount = (subtotal * appliedCoupon.discountPercentage) / 100;
    
    // Check local configurations values
    if (appliedCoupon.code === 'TEXVOR20' && discount > 500) discount = 500;
    if (appliedCoupon.code === 'FESTIVE30' && discount > 1000) discount = 1000;
    
    return Math.round(discount);
  };

  const getTax = () => {
    const afterDiscount = getSubtotal() - getDiscountAmount();
    return Math.round(afterDiscount * 0.18); // GST 18 percent
  };

  const getShipping = () => {
    const subtotal = getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal > 1500 ? 0 : 99; // Free above 1500
  };

  const getGrandTotal = () => {
    return (getSubtotal() - getDiscountAmount()) + getTax() + getShipping();
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      wishlistItems,
      appliedCoupon,
      couponError,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      applyCoupon,
      removeCoupon,
      getSubtotal,
      getDiscountAmount,
      getTax,
      getShipping,
      getGrandTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
