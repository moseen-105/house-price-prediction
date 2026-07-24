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
  const [reviewPhotos, setReviewPhotos] = useState([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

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

  const defaultReviews = [];

  const getLocalStoredReviews = (productId) => {
    try {
      const saved = localStorage.getItem(`local_reviews_${productId}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  };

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

      // Load product reviews with local storage fallback
      const localRev = getLocalStoredReviews(id);
      try {
        const res = await axios.get(`/api/reviews/${id}`);
        if (res.data.success && res.data.data && res.data.data.length > 0) {
          const merged = localRev ? [...localRev, ...res.data.data.filter(r => !localRev.some(lr => lr._id === r._id))] : res.data.data;
          setReviews(merged);
        } else {
          setReviews(localRev || []);
        }
      } catch (e) {
        setReviews(localRev || []);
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

  const saveReviewsToLocal = (newReviews) => {
    try {
      localStorage.setItem(`local_reviews_${id}`, JSON.stringify(newReviews));
    } catch (e) {
      console.warn('[Reviews] LocalStorage save error:', e);
    }
  };

  const handlePhotoFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setReviewPhotos(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddPhotoUrl = () => {
    if (photoUrlInput.trim()) {
      setReviewPhotos(prev => [...prev, photoUrlInput.trim()]);
      setPhotoUrlInput('');
    }
  };

  const handleRemovePhoto = (index) => {
    setReviewPhotos(prev => prev.filter((_, i) => i !== index));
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

    const newReview = {
      _id: 'rev_usr_' + Date.now(),
      userName: user.name || 'Customer',
      rating: reviewRating,
      comment: reviewComment,
      photos: reviewPhotos,
      verifiedPurchase: true,
      createdAt: new Date()
    };

    try {
      const res = await axios.post('/api/reviews', {
        productId: product._id,
        rating: reviewRating,
        comment: reviewComment,
        photos: reviewPhotos
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success && res.data.data) {
        const added = { ...res.data.data, photos: res.data.data.photos || reviewPhotos };
        setReviews(prev => {
          const updated = [added, ...prev];
          saveReviewsToLocal(updated);
          return updated;
        });
      } else {
        setReviews(prev => {
          const updated = [newReview, ...prev];
          saveReviewsToLocal(updated);
          return updated;
        });
      }
    } catch (err) {
      console.warn('[Review Server Offline] Saving review locally');
      setReviews(prev => {
        const updated = [newReview, ...prev];
        saveReviewsToLocal(updated);
        return updated;
      });
    } finally {
      setSubmittingReview(false);
      setReviewComment('');
      setReviewPhotos([]);
      setPhotoUrlInput('');
      setToastMessage('REVIEW SUBMITTED SUCCESSFULLY!');
      setTimeout(() => setToastMessage(''), 3000);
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
                  Size Coordinate: <strong style={{ color: 'var(--text-primary)' }}>{selectedSize || 'Select Size'}</strong>
                </span>
                {selectedSize && (() => {
                  const stockCount = (product.sizes_stock && typeof product.sizes_stock === 'object' && selectedSize in product.sizes_stock)
                    ? Number(product.sizes_stock[selectedSize])
                    : (Number(product.stock) || 10);
                  return (
                    <span style={{ fontSize: '11px', fontWeight: 600, color: stockCount === 0 ? '#ff3d00' : (stockCount <= 5 ? 'var(--gold-primary)' : '#00b853') }}>
                      {stockCount === 0 ? 'Out of Stock' : `${stockCount} Available`}
                    </span>
                  );
                })()}
              </div>

              {/* Size Buttons Grid */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {product.sizes && product.sizes.map(sz => {
                  const sizeStock = (product.sizes_stock && typeof product.sizes_stock === 'object' && sz in product.sizes_stock)
                    ? Number(product.sizes_stock[sz])
                    : (Number(product.stock) || 10);
                  const isOutOfStock = sizeStock === 0;
                  const isSelected = selectedSize === sz;

                  return (
                    <button
                      key={sz}
                      disabled={isOutOfStock}
                      onClick={() => setSelectedSize(sz)}
                      style={{
                        minWidth: '45px',
                        height: '45px',
                        padding: '0 10px',
                        backgroundColor: isSelected ? 'var(--gold-primary)' : 'var(--bg-secondary)',
                        color: isOutOfStock ? 'var(--text-muted)' : (isSelected ? 'var(--black)' : 'var(--text-primary)'),
                        border: isOutOfStock 
                          ? '1px dashed rgba(255, 61, 0, 0.4)' 
                          : (isSelected ? '1.5px solid var(--gold-primary)' : '1px solid var(--border-color)'),
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        textDecoration: isOutOfStock ? 'line-through' : 'none',
                        opacity: isOutOfStock ? 0.4 : 1,
                        transition: 'all 0.2s ease',
                        display: 'inline-flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1.2
                      }}
                      title={isOutOfStock ? `${sz} is Out of Stock` : `${sizeStock} items available in stock`}
                    >
                      <span>{sz}</span>
                      <span style={{ fontSize: '9px', fontWeight: 500, opacity: 0.85 }}>
                        {isOutOfStock ? 'Out' : `${sizeStock} left`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Detailed Selected Size Stock Alert Badge */}
              {selectedSize && (() => {
                const stockCount = (product.sizes_stock && typeof product.sizes_stock === 'object' && selectedSize in product.sizes_stock)
                  ? Number(product.sizes_stock[selectedSize])
                  : (Number(product.stock) || 10);

                if (stockCount === 0) {
                  return (
                    <div style={{
                      marginTop: '12px',
                      padding: '10px 14px',
                      backgroundColor: 'rgba(255, 61, 0, 0.1)',
                      border: '1px solid #ff3d00',
                      borderRadius: '6px',
                      color: '#ff3d00',
                      fontSize: '12px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span>⚠️</span>
                      <span><strong>Size {selectedSize}</strong> is currently <strong>Out of Stock</strong>. Restocking soon!</span>
                    </div>
                  );
                }

                if (stockCount <= 5) {
                  return (
                    <div style={{
                      marginTop: '12px',
                      padding: '10px 14px',
                      backgroundColor: 'rgba(212, 175, 55, 0.1)',
                      border: '1px solid var(--gold-primary)',
                      borderRadius: '6px',
                      color: 'var(--gold-primary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span>⚡</span>
                      <span>Hurry! Only <strong>{stockCount} items</strong> left in <strong>Size {selectedSize}</strong>!</span>
                    </div>
                  );
                }

                return (
                  <div style={{
                    marginTop: '12px',
                    padding: '10px 14px',
                    backgroundColor: 'rgba(0, 184, 83, 0.1)',
                    border: '1px solid #00b853',
                    borderRadius: '6px',
                    color: '#00b853',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>✓</span>
                    <span><strong>In Stock:</strong> {stockCount} items available in <strong>Size {selectedSize}</strong></span>
                  </div>
                );
              })()}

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

            {(isProductOutOfStock || currentSizeStock === 0) && (
              <button
                type="button"
                onClick={() => {
                  const email = prompt('Enter your email for restock alert:', user ? user.email : '');
                  if (email && email.trim()) {
                    setToastMessage(`✓ RESTOCK ALERT REGISTERED FOR ${selectedSize || 'PRODUCT'}! WE WILL NOTIFY YOU.`);
                    setTimeout(() => setToastMessage(''), 4000);
                  }
                }}
                className="btn-outline"
                style={{
                  padding: '16px 20px',
                  borderColor: '#ff3d00',
                  color: '#ff3d00',
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
              >
                <span>🔔</span>
                <span>Notify Me</span>
              </button>
            )}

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
        
        {/* Section Header */}
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '30px', color: 'var(--text-primary)' }}>
          Product Ratings & Reviews
        </h2>

        {/* Dynamic calculations for Rating breakdown UI */}
        {(() => {
          const totalRevCount = reviews.length;
          const starCounts = {
            5: reviews.filter(r => r.rating === 5).length,
            4: reviews.filter(r => r.rating === 4).length,
            3: reviews.filter(r => r.rating === 3).length,
            2: reviews.filter(r => r.rating === 2).length,
            1: reviews.filter(r => r.rating === 1).length,
          };

          const totalRatingsCount = starCounts[5] + starCounts[4] + starCounts[3] + starCounts[2] + starCounts[1];
          const weightedSum = (starCounts[5] * 5) + (starCounts[4] * 4) + (starCounts[3] * 3) + (starCounts[2] * 2) + (starCounts[1] * 1);
          const avgScore = totalRatingsCount > 0 ? (weightedSum / totalRatingsCount).toFixed(1) : '0.0';

          // Collect all customer review photos
          const customerPhotos = [];
          reviews.forEach(r => {
            if (r.photos && Array.isArray(r.photos)) {
              r.photos.forEach(p => {
                if (p) customerPhotos.push({ img: p, userName: r.userName, rating: r.rating });
              });
            }
          });

          const ratingLevels = [
            { level: 5, label: 'Very Good', color: '#00b853', count: starCounts[5] },
            { level: 4, label: 'Good', color: '#26a541', count: starCounts[4] },
            { level: 3, label: 'Ok-Ok', color: '#ffb400', count: starCounts[3] },
            { level: 2, label: 'Bad', color: '#ff8f00', count: starCounts[2] },
            { level: 1, label: 'Very Bad', color: '#ff3d00', count: starCounts[1] }
          ];

          const ratingLabelsMap = {
            1: 'Very Bad',
            2: 'Bad',
            3: 'Ok-Ok',
            4: 'Good',
            5: 'Very Good'
          };

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              
              {/* Rating Summary Card (Green score badge + Breakdown Bars) */}
              <div style={{ 
                display: 'flex', 
                gap: '40px', 
                alignItems: 'center', 
                backgroundColor: 'var(--bg-secondary)', 
                border: '1px solid var(--border-color)', 
                borderRadius: '12px', 
                padding: '30px', 
                flexWrap: 'wrap' 
              }}>
                
                {/* Left: Green Rating Badge Box */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: '160px',
                  backgroundColor: '#00b853',
                  borderRadius: '12px',
                  padding: '20px 15px 15px 15px',
                  boxShadow: '0 4px 15px rgba(0, 184, 83, 0.25)'
                }}>
                  <div style={{ color: '#FFFFFF', fontSize: '38px', fontWeight: 800, lineHeight: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{avgScore}</span>
                    <span style={{ fontSize: '26px' }}>★</span>
                  </div>
                  <div style={{
                    marginTop: '15px',
                    width: '100%',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    padding: '10px 8px',
                    textAlign: 'center',
                    color: '#222222',
                    fontSize: '12px',
                    fontWeight: 600
                  }}>
                    <div style={{ color: '#555555', fontSize: '11px', marginBottom: '2px' }}>{totalRatingsCount} ratings</div>
                    <div style={{ color: '#777777', fontSize: '10px' }}>{totalRevCount} reviews</div>
                  </div>
                </div>

                {/* Right: 5 Star Distribution Bars */}
                <div style={{ flex: 1, minWidth: '260px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {ratingLevels.map(rl => {
                    const percent = totalRatingsCount > 0 ? Math.round((rl.count / totalRatingsCount) * 100) : 0;
                    return (
                      <div key={rl.level} style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '13px' }}>
                        <span style={{ width: '80px', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 500 }}>
                          {rl.label}
                        </span>
                        <div style={{ flex: 1, height: '8px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
                          <div style={{ width: `${percent}%`, height: '100%', backgroundColor: rl.color, borderRadius: '10px', transition: 'width 0.5s ease-in-out' }}></div>
                        </div>
                        <span style={{ minWidth: '35px', textAlign: 'right', color: 'var(--text-muted)', fontSize: '12px' }}>
                          {rl.count}
                        </span>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Real Customer Photos Section */}
              {customerPhotos.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '30px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>Real Photos ({customerPhotos.length})</span>
                    <span style={{ fontSize: '11px', color: 'var(--gold-primary)', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      ★ Verified Customer Uploads
                    </span>
                  </h3>

                  <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', paddingBottom: '10px' }} className="custom-scroll">
                    {customerPhotos.map((item, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setLightboxPhoto(item.img)}
                        style={{
                          minWidth: '110px',
                          height: '130px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '1.5px solid var(--border-color)',
                          cursor: 'pointer',
                          position: 'relative',
                          flexShrink: 0,
                          transition: 'transform 0.2s ease, border-color 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.04)';
                          e.currentTarget.style.borderColor = 'var(--gold-primary)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.borderColor = 'var(--border-color)';
                        }}
                      >
                        <img src={item.img} alt={`Customer upload ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                          padding: '4px 6px',
                          color: '#FFFFFF',
                          fontSize: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}>
                          <span>{item.userName.split(' ')[0]}</span>
                          <span style={{ color: '#00b853' }}>★ {item.rating}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews List & Write Review Form Split Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }} className="details-reviews-grid">
                
                {/* Left Column: Reviews List */}
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '25px' }}>
                    Customer Feedback ({reviews.length})
                  </h3>

                  {reviews.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No reviews have been written for this product yet. Be the first to review!</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {reviews.map(rev => (
                        <div key={rev._id} style={{
                          backgroundColor: 'var(--bg-secondary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '8px',
                          padding: '20px'
                        }}>
                          
                          {/* User Header */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--gold-primary)',
                                color: '#000',
                                fontWeight: 700,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px'
                              }}>
                                {rev.userName ? rev.userName.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{rev.userName}</div>
                                {rev.verifiedPurchase && (
                                  <span style={{ color: '#00b853', fontSize: '10px', fontWeight: 600 }}>✓ Verified Buyer</span>
                                )}
                              </div>
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent'}
                            </span>
                          </div>

                          {/* Star Rating Badge */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                            <span style={{
                              backgroundColor: rev.rating >= 4 ? '#00b853' : (rev.rating === 3 ? '#ffb400' : '#ff3d00'),
                              color: '#FFFFFF',
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}>
                              {rev.rating} ★
                            </span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                              {ratingLabelsMap[rev.rating] || 'Good'}
                            </span>
                          </div>

                          {/* Review Comment */}
                          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', marginBottom: rev.photos?.length ? '12px' : '0' }}>
                            {rev.comment}
                          </p>

                          {/* Review Photos attached */}
                          {rev.photos && rev.photos.length > 0 && (
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                              {rev.photos.map((p, pIdx) => (
                                <img
                                  key={pIdx}
                                  src={p}
                                  alt="Review attachment"
                                  onClick={() => setLightboxPhoto(p)}
                                  style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '6px',
                                    objectFit: 'cover',
                                    cursor: 'pointer',
                                    border: '1px solid var(--border-color)'
                                  }}
                                />
                              ))}
                            </div>
                          )}

                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Write a Review Form */}
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '25px' }}>
                    Rate & Review Product
                  </h3>

                  {user ? (
                    <form onSubmit={handleWriteReview} style={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '25px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '20px'
                    }}>

                      {/* Select Star Rating */}
                      <div>
                        <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                          Overall Rating: <span style={{ color: 'var(--gold-primary)' }}>{ratingLabelsMap[reviewRating]}</span>
                        </label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '24px',
                                color: star <= reviewRating ? 'var(--gold-primary)' : 'var(--text-muted)',
                                transition: 'transform 0.15s ease'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Review Comment Box */}
                      <div>
                        <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                          Write Detailed Review
                        </label>
                        <textarea
                          rows="4"
                          required
                          placeholder="Tell us about the fit, fabric feel, stitch quality, or color accuracy..."
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          style={{
                            width: '100%',
                            backgroundColor: 'var(--bg-primary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            padding: '12px 14px',
                            fontSize: '13px',
                            borderRadius: '6px',
                            resize: 'vertical'
                          }}
                        />
                      </div>

                      {/* Upload Real Customer Photos */}
                      <div>
                        <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                          Add Real Photos (Optional)
                        </label>
                        
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                          {/* Choose file input */}
                          <label style={{
                            backgroundColor: 'var(--bg-primary)',
                            border: '1px dashed var(--gold-primary)',
                            color: 'var(--gold-primary)',
                            padding: '10px 16px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontWeight: 600
                          }}>
                            <span>📷 Upload Image Files</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              multiple 
                              onChange={handlePhotoFileUpload} 
                              style={{ display: 'none' }} 
                            />
                          </label>

                          {/* Or Add Image URL */}
                          <div style={{ display: 'flex', gap: '6px', flex: 1, minWidth: '200px' }}>
                            <input
                              type="url"
                              placeholder="Or paste image URL..."
                              value={photoUrlInput}
                              onChange={(e) => setPhotoUrlInput(e.target.value)}
                              style={{
                                flex: 1,
                                backgroundColor: 'var(--bg-primary)',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-primary)',
                                padding: '8px 12px',
                                fontSize: '12px',
                                borderRadius: '6px'
                              }}
                            />
                            <button
                              type="button"
                              onClick={handleAddPhotoUrl}
                              style={{
                                backgroundColor: 'var(--bg-primary)',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-primary)',
                                padding: '8px 12px',
                                fontSize: '12px',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              Add
                            </button>
                          </div>
                        </div>

                        {/* Live Photo Thumbnail Previews */}
                        {reviewPhotos.length > 0 && (
                          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
                            {reviewPhotos.map((photo, idx) => (
                              <div key={idx} style={{ position: 'relative', width: '60px', height: '60px' }}>
                                <img src={photo} alt="Upload preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--gold-primary)' }} />
                                <button
                                  type="button"
                                  onClick={() => handleRemovePhoto(idx)}
                                  style={{
                                    position: 'absolute',
                                    top: '-6px',
                                    right: '-6px',
                                    backgroundColor: '#ff3d00',
                                    color: '#FFF',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '18px',
                                    height: '18px',
                                    fontSize: '11px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {reviewError && (
                        <p style={{ color: 'var(--alert-danger)', fontSize: '12px' }}>{reviewError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="btn-gold"
                        style={{ padding: '14px', width: '100%', fontSize: '13px', fontWeight: 700 }}
                      >
                        {submittingReview ? 'Submitting Review...' : 'SUBMIT REVIEW'}
                      </button>

                    </form>
                  ) : (
                    <div style={{
                      textAlign: 'center',
                      padding: '40px 20px',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px'
                    }}>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
                        Please login to write reviews and upload real product photos.
                      </p>
                      <Link to="/login" className="btn-gold" style={{ padding: '10px 20px', fontSize: '11px' }}>
                        Login to Review
                      </Link>
                    </div>
                  )}

                </div>

              </div>

              {/* Lightbox Enlarged Photo Modal */}
              {lightboxPhoto && (
                <div 
                  onClick={() => setLightboxPhoto(null)}
                  style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.85)',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px'
                  }}
                >
                  <div style={{ position: 'relative', maxWidth: '800px', maxHeight: '85vh' }}>
                    <img src={lightboxPhoto} alt="Customer Full Lightbox" style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '8px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }} />
                    <button
                      onClick={() => setLightboxPhoto(null)}
                      style={{
                        position: 'absolute',
                        top: '-15px',
                        right: '-15px',
                        backgroundColor: 'var(--gold-primary)',
                        color: '#000',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        fontWeight: 700,
                        fontSize: '18px',
                        cursor: 'pointer'
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

            </div>
          );
        })()}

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
