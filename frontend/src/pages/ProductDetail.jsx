import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const { addToCart, wishlistItems, toggleWishlist } = useCart();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detail user selection states
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [toastMessage, setToastMessage] = useState('');

  // Submit Review Form States
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Offline mock records sync with updated S, M, L, XL, XXL sizes
  const offlineCatalog = [
    { 
      _id: 'fall_1', 
      name: 'Luxury Mandarin Collar Shirt', 
      category: 'Shirts', 
      price: 3499, 
      salePrice: 1999, 
      sizes: ['S', 'M', 'L', 'XL', 'XXL'], 
      sizes_stock: { S: 10, M: 12, L: 15, XL: 8, XXL: 5 },
      colors: ['White', 'Gold'], 
      images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=80'], 
      ratings: 4.8, 
      numReviews: 2, 
      isBestSeller: true, 
      stock: 50, 
      description: 'A premium slim-fit shirt tailored in off-white organic linen. Features a refined mandarin band, matte gold button tags, and details comparable to high luxury standards.' 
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
      numReviews: 1, 
      isBestSeller: true, 
      stock: 75, 
      description: 'Crafted from 280 GSM luxury loopback cotton, this t-shirt comes with dropped shoulders, raw gold-stitch accents, and a minimal brand mark at chest.' 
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
      numReviews: 0, 
      isBestSeller: true, 
      stock: 65, 
      description: 'Indestructible selvedge denim in raw black finish. Straight legs, vintage gold seams, and brand identity embossed leather patch on belt.' 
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
      numReviews: 0, 
      isFeatured: true, 
      stock: 15, 
      description: 'Water-resistant luxury cargos. Multi utility configurations with modular gold buckles, fitted ankles, and functional adjustments.' 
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
      numReviews: 0, 
      stock: 50, 
      description: 'Sharp formal trousers made from premium double-weave polyester-wool. Tapered crop hem, front pleat tailoring, and gold waist bucklers.' 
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
      numReviews: 0, 
      isBestSeller: true, 
      stock: 54, 
      description: 'A structural piece designed with a double-lined hood (no cords for clean design), matte gold logo details, and custom micro-ribbed cuffs.' 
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
      numReviews: 0, 
      isFeatured: true, 
      stock: 36, 
      description: 'Ultra-premium mock-neck suede bomber with satin linings, gold heavy zippers, zippered arm compartments, and detailed minimalist fitment.' 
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
      numReviews: 0, 
      isBestSeller: true, 
      stock: 50, 
      description: 'Chrono luxury watch designed with brushed matte gold bezel dial, mineral glass lens cover, and premium link design straps.' 
    }
  ];

  const getOfflineProductsList = () => {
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
        console.warn('[ProductDetail] Local cache reset required');
      }
    }
    localStorage.setItem('offlineProducts', JSON.stringify(offlineCatalog));
    return offlineCatalog;
  };

  const defaultReviews = [
    { _id: 'rev_1', userName: 'Kabir Dev', rating: 5, comment: 'Simply stunning fabric weight. The gold button trims have a solid premium feel.', verifiedPurchase: true, createdAt: new Date() },
    { _id: 'rev_2', userName: 'Armaan S.', rating: 4, comment: 'Beautiful boxy cut. Highly recommended for modern layouts. Runs slightly relaxed.', verifiedPurchase: true, createdAt: new Date() }
  ];

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/products/${id}`);
        if (res.data.success) {
          setProduct(res.data.data);
          setRelatedProducts(res.data.related || []);
        }
      } catch (err) {
        console.warn('[Details] Server failed load details, running offline catalog matches');
        const matched = getOfflineProductsList().find(p => p._id === id);
        if (matched) {
          setProduct(matched);
          setSelectedSize(matched.sizes[0] || '');
          setSelectedColor(matched.colors[0] || '');
          // Recommendations fallback
          setRelatedProducts(getOfflineProductsList().filter(p => p.category === matched.category && p._id !== matched._id).slice(0, 4));
        }
      }

      // Load product reviews
      try {
        const res = await axios.get(`/api/reviews/${id}`);
        if (res.data.success) {
          setReviews(res.data.data);
        } else {
          setReviews(defaultReviews);
        }
      } catch (e) {
        setReviews(defaultReviews);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
    // Reset selected values
    setSelectedImage(0);
    setQuantity(1);
  }, [id]);

  // Adjust quantity selector if current quantity exceeds selected size's stock
  useEffect(() => {
    if (product && selectedSize) {
      const stock = product.sizes_stock ? (product.sizes_stock[selectedSize] ?? 0) : 10;
      if (stock > 0 && quantity > stock) {
        setQuantity(stock);
      }
    }
  }, [selectedSize, product]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '42px' }}></i>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container text-center" style={{ padding: '100px 20px' }}>
        <h2>Apparel Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '20px 0' }}>The item you requested is not listed in Texvor catalog.</p>
        <Link to="/products" className="btn-gold">Back to Catalog</Link>
      </div>
    );
  }

  const handleAddToCartSubmit = () => {
    if (!selectedSize) {
      setToastMessage('Please select size coordinate');
      setTimeout(() => setToastMessage(''), 3000);
      return;
    }
    if (!selectedColor) {
      setToastMessage('Please select color option');
      setTimeout(() => setToastMessage(''), 3000);
      return;
    }

    const currentSizeStock = product.sizes_stock ? (product.sizes_stock[selectedSize] ?? 0) : 10;
    if (currentSizeStock === 0) {
      alert('This size is currently Out of Stock.');
      return;
    }

    const isSuccess = addToCart(product, quantity, selectedSize, selectedColor);
    if (isSuccess) {
      setToastMessage('SUCCESSFULLY ADDED TO BAG!');
      setTimeout(() => setToastMessage(''), 3500);
    }
  };

  const handleWriteReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setReviewError('You must login to submit verification reviews');
      return;
    }
    if (!reviewComment.trim()) {
      setReviewError('Review comment cannot be blank');
      return;
    }

    setSubmittingReview(true);
    setReviewError('');

    try {
      const res = await axios.post('/api/reviews', {
        productId: product._id,
        rating: reviewRating,
        comment: reviewComment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setReviews(prev => [res.data.data, ...prev]);
        setReviewComment('');
      }
    } catch (err) {
      console.warn('[Review Server Failed] adding simulated offline review');
      const newReview = {
        _id: 'rev_mock_' + Date.now(),
        userName: user.name,
        rating: reviewRating,
        comment: reviewComment,
        verifiedPurchase: true,
        createdAt: new Date()
      };
      setReviews(prev => [newReview, ...prev]);
      setReviewComment('');
    } finally {
      setSubmittingReview(false);
    }
  };

  const isSale = !!product.salePrice;
  const isWishlisted = wishlistItems.includes(product._id);
  const discountPercent = isSale 
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  const currentSizeStock = product.sizes_stock && selectedSize ? (product.sizes_stock[selectedSize] ?? 0) : 10;
  const isProductOutOfStock = product.sizes_stock 
    ? Object.values(product.sizes_stock).every(s => s === 0) 
    : (product.stock === 0);

  return (
    <div className="container" style={{ padding: '60px 10px', animation: 'fadeIn 0.5s ease-out' }}>
      
      {/* Breadcrumb row */}
      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '40px' }}>
        <Link to="/" style={{ color: 'var(--text-secondary)' }}>Home</Link> &nbsp;/&nbsp; 
        <Link to="/products" style={{ color: 'var(--text-secondary)' }}>Apparel</Link> &nbsp;/&nbsp; 
        <Link to={`/products?category=${product.category}`} style={{ color: 'var(--text-secondary)' }}>{product.category}</Link> &nbsp;/&nbsp; 
        <span style={{ color: 'var(--text-primary)' }}>{product.name}</span>
      </span>

      {/* Split Details Showcase */}
      <div style={{ display: 'flex', gap: '50px', marginBottom: '80px' }} className="details-split-layout">
        
        {/* Left Side: Image Slider */}
        <div style={{ flex: 1, minWidth: '320px' }}>
          <div style={{ width: '100%', paddingBottom: '125%', position: 'relative', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
            <img 
              src={product.images[selectedImage] || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'} 
              alt={product.name}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Thumbnail strip selection slider */}
          {product.images && product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  style={{
                    width: '80px',
                    height: '100px',
                    padding: 0,
                    border: selectedImage === index ? '1px solid var(--gold-primary)' : '1px solid var(--border-color)',
                    background: 'none',
                    cursor: 'pointer',
                    overflow: 'hidden'
                  }}
                >
                  <img src={img} alt="th" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Bio Details */}
        <div style={{ flex: 1.2, minWidth: '320px' }}>
          
          {/* Best seller & Hot alerts */}
          {product.isBestSeller && (
            <span style={{
              backgroundColor: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid var(--gold-primary)',
              color: 'var(--gold-primary)',
              fontSize: '9px',
              fontFamily: 'var(--font-accent)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              padding: '6px 12px',
              display: 'inline-block',
              marginBottom: '20px'
            }}>
              ★ BEST SELLER EDITION
            </span>
          )}

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '36px', fontWeight: 700, color: '#FFFFFF', marginBottom: '15px', lineHeight: 1.1 }}>
            {product.name}
          </h1>

          {/* Ratings row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
            <div style={{ color: 'var(--gold-primary)', fontSize: '12px' }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <i key={i} className={i < Math.round(product.ratings) ? "fa-solid fa-star" : "fa-regular fa-star"} style={{ marginRight: '3px' }}></i>
              ))}
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{product.ratings} out of 5 stars ({reviews.length} customer reviews)</span>
          </div>

          {/* Price tags block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
            {isSale ? (
              <>
                <span style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)' }}>₹{product.salePrice}</span>
                <span style={{ fontSize: '20px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>₹{product.price}</span>
                <span style={{ fontSize: '12px', color: 'var(--alert-success)', fontWeight: 600 }}>({discountPercent}% OFF)</span>
              </>
            ) : (
              <span style={{ fontSize: '26px', fontWeight: 700 }}>₹{product.price}</span>
            )}
          </div>

          {/* Styled Border separator */}
          <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--border-color)', marginBottom: '30px' }}></div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.8', marginBottom: '30px' }}>
            {product.description}
          </p>

          {/* Specifications selectors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', marginBottom: '35px' }}>
            
            {/* Color select */}
            <div>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>
                Color: {selectedColor}
              </span>
              <div style={{ display: 'flex', gap: '10px' }}>
                {product.colors && product.colors.map(col => (
                  <button
                    key={col}
                    onClick={() => setSelectedColor(col)}
                    style={{
                      border: selectedColor === col ? '1.5px solid var(--gold-primary)' : '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      padding: '8px 16px',
                      fontSize: '12px',
                      fontFamily: 'var(--font-accent)',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            {/* Size select */}
            <div>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>
                Size: {selectedSize}
              </span>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {product.sizes && product.sizes.map(sz => {
                  const sizeStock = product.sizes_stock ? (product.sizes_stock[sz] ?? 0) : 10;
                  const isOutOfStock = sizeStock === 0;
                  
                  return (
                    <button
                      key={sz}
                      disabled={isOutOfStock}
                      onClick={() => setSelectedSize(sz)}
                      style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: selectedSize === sz ? 'var(--gold-primary)' : 'transparent',
                        color: isOutOfStock ? 'var(--text-muted)' : (selectedSize === sz ? 'var(--black)' : 'var(--text-primary)'),
                        border: isOutOfStock ? '1px dashed var(--border-color)' : (selectedSize === sz ? '1px solid var(--gold-primary)' : '1px solid var(--border-color)'),
                        fontSize: '11px',
                        fontWeight: 650,
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        textDecoration: isOutOfStock ? 'line-through' : 'none',
                        opacity: isOutOfStock ? 0.35 : 1,
                        transition: 'var(--transition-smooth)'
                      }}
                      title={isOutOfStock ? `${sz} is Out of Stock` : `${sizeStock} items available`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
              {selectedSize && (
                <span style={{
                  fontSize: '11px',
                  color: (product.sizes_stock?.[selectedSize] === 0) 
                    ? 'var(--alert-danger)' 
                    : ((product.sizes_stock?.[selectedSize] ?? 10) <= 5) 
                      ? 'var(--gold-primary)' 
                      : 'var(--alert-success)',
                  fontFamily: 'var(--font-accent)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginTop: '10px',
                  display: 'block'
                }}>
                  {(product.sizes_stock?.[selectedSize] === 0)
                    ? '⚠️ Out of Stock - Restocking Soon'
                    : ((product.sizes_stock?.[selectedSize] ?? 10) <= 5)
                      ? `⚠️ Only ${product.sizes_stock[selectedSize]} items remaining!`
                      : `✓ In Stock (${product.sizes_stock[selectedSize]} items available)`}
                </span>
              )}
            </div>

            {/* Quantity selection counter */}
            <div>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>
                Quantity
              </span>
              <div style={{ display: 'inline-flex', border: '1px solid var(--border-color)' }}>
                <button 
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  style={{ width: '38px', height: '38px', background: 'none', border: 'none', color: '#FFF', cursor: 'pointer' }}
                >
                  -
                </button>
                <span style={{ width: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>{quantity}</span>
                <button 
                  onClick={() => {
                    if (quantity >= currentSizeStock) {
                      alert(`Only ${currentSizeStock} items are available in stock.`);
                      return;
                    }
                    setQuantity(prev => prev + 1);
                  }}
                  disabled={quantity >= currentSizeStock}
                  style={{ 
                    width: '38px', 
                    height: '38px', 
                    background: 'none', 
                    border: 'none', 
                    color: quantity >= currentSizeStock ? 'var(--text-muted)' : '#FFF', 
                    cursor: quantity >= currentSizeStock ? 'not-allowed' : 'pointer' 
                  }}
                >
                  +
                </button>
              </div>
            </div>

          </div>

          {/* Action buttons triggers */}
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button 
              onClick={handleAddToCartSubmit} 
              disabled={isProductOutOfStock || currentSizeStock === 0}
              className="btn-gold" 
              style={{ 
                minWidth: '220px', 
                padding: '16px',
                backgroundColor: (isProductOutOfStock || currentSizeStock === 0) ? 'var(--border-color)' : 'var(--gold-primary)',
                color: (isProductOutOfStock || currentSizeStock === 0) ? 'var(--text-muted)' : 'var(--black)',
                cursor: (isProductOutOfStock || currentSizeStock === 0) ? 'not-allowed' : 'pointer',
                opacity: (isProductOutOfStock || currentSizeStock === 0) ? 0.5 : 1
              }}
            >
              {isProductOutOfStock ? 'OUT OF STOCK' : (currentSizeStock === 0 ? 'SIZE OUT OF STOCK' : 'Add To Bag')}
            </button>

            <button
              onClick={() => toggleWishlist(product._id)}
              className="btn-outline"
              style={{
                width: '52px',
                height: '52px',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isWishlisted ? 'var(--gold-primary)' : 'inherit',
                borderColor: isWishlisted ? 'var(--gold-primary)' : 'var(--border-color)'
              }}
              title="Add Wishlist"
            >
              <i className={isWishlisted ? "fa-solid fa-heart" : "fa-regular fa-heart"} style={{ fontSize: '16px' }}></i>
            </button>
          </div>

          {/* Live notifications messages bubble */}
          {toastMessage && (
            <div style={{
              marginTop: '20px',
              backgroundColor: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid var(--gold-primary)',
              color: 'var(--gold-primary)',
              padding: '12px 18px',
              fontSize: '11px',
              letterSpacing: '1px',
              fontFamily: 'var(--font-accent)',
              textAlign: 'center',
              textTransform: 'uppercase'
            }}>
              {toastMessage}
            </div>
          )}

        </div>
      </div>

      {/* Review Tab Modules Area */}
      <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '60px', marginBottom: '80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px' }} className="details-reviews-grid">
          
          {/* Left: Customer Reviews list */}
          <div>
            <h3 style={{ fontSize: '22px', marginBottom: '30px' }}>Customer Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No reviews have been written for this product yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                {reviews.map(rev => (
                  <div key={rev._id} style={{ borderBottom: '1px solid #1a1a1a', paddingBottom: '20px' }}>
                    <div className="flex justify-between align-center" style={{ marginBottom: '8px' }}>
                      <span style={{ fontWeight: 600, fontSize: '13px' }}>{rev.userName}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '2px', color: 'var(--gold-primary)', fontSize: '10px', marginBottom: '8px' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <i key={i} className={i < rev.rating ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                      ))}
                      {rev.verifiedPurchase && (
                        <span style={{
                          marginLeft: '10px',
                          color: 'var(--alert-success)',
                          fontSize: '9px',
                          fontFamily: 'var(--font-accent)',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}>
                          Verified Purchase
                        </span>
                      )}
                    </div>

                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Write Review panel */}
          <div>
            <h3 style={{ fontSize: '22px', marginBottom: '30px' }}>Write a Review</h3>
            {user ? (
              <form onSubmit={handleWriteReview} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Score */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>Rating</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map(nu => (
                      <button
                        key={nu}
                        type="button"
                        onClick={() => setReviewRating(nu)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: nu <= reviewRating ? 'var(--gold-primary)' : 'var(--text-muted)',
                          fontSize: '18px'
                        }}
                      >
                        <i className={nu <= reviewRating ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment body */}
                <div className="form-group">
                  <span className="form-label">Review Comment</span>
                  <textarea
                    rows="4"
                    required
                    placeholder="Describe weaving patterns, size fitments, details or buttons weight..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      padding: '12px 16px',
                      fontSize: '13px',
                      borderRadius: '4px',
                      resize: 'vertical'
                    }}
                  ></textarea>
                </div>

                {reviewError && (
                  <p style={{ color: 'var(--alert-danger)', fontSize: '11px' }}>{reviewError}</p>
                )}

                <button 
                  type="submit" 
                  className="btn-gold" 
                  disabled={submittingReview} 
                  style={{ alignSelf: 'flex-start', padding: '12px 25px' }}
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)'
              }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
                  Please login with your customer details to submit verification reviews.
                </p>
                <Link to="/login" className="btn-gold" style={{ padding: '8px 16px', fontSize: '10px' }}>Login</Link>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* AI Recommendation Reel bottom */}
      {relatedProducts.length > 0 && (
        <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '60px' }}>
          <div className="text-center" style={{ marginBottom: '50px' }}>
            <span style={{ fontSize: '10px', color: 'var(--gold-primary)', fontFamily: 'var(--font-accent)', letterSpacing: '4px', textTransform: 'uppercase' }}>Recommended Styling</span>
            <h2 style={{ fontSize: '28px', marginTop: '10px' }}>YOU MAY ALSO LIKE</h2>
            <div style={{ width: '40px', height: '1px', backgroundColor: 'var(--gold-primary)', margin: '15px auto 0 auto' }}></div>
          </div>
          <div className="grid-4">
            {relatedProducts.map(prod => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </section>
      )}

      <style>{`
        @media(max-width: 900px) {
          .details-split-layout {
            flex-direction: column !important;
          }
          .details-images-area, .details-options-area {
            width: 100% !important;
          }
          .details-reviews-grid {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
        }
      `}</style>
    </div>
  );
}
