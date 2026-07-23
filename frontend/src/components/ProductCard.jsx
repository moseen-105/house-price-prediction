import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, wishlistItems, toggleWishlist } = useCart();
  const [addingSizeActive, setAddingSizeActive] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const price = product.salePrice || product.price;
  const isSale = !!product.salePrice;
  const isWishlisted = wishlistItems.includes(product._id);

  // Compute discount percentage
  const discountPercent = isSale 
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  const handleSizeClick = (size) => {
    addToCart(product, 1, size, product.colors[0] || 'Standard');
    setAddingSizeActive(false);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 2000);
  };

  return (
    <div className="product-card">
      <div className="img-container">
        
        {/* Badge selectors */}
        {isSale && (
          <span className="badge badge-sale">-{discountPercent}%</span>
        )}
        {!isSale && product.isBestSeller && (
          <span className="badge">Best Seller</span>
        )}
        {!isSale && !product.isBestSeller && product.isFeatured && (
          <span className="badge" style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}>Featured</span>
        )}

        {/* Wishlist button */}
        <button 
          className="wishlist-btn"
          onClick={() => toggleWishlist(product._id)}
          style={{ color: isWishlisted ? 'var(--gold-primary)' : 'inherit' }}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <i className={isWishlisted ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
        </button>

        {/* Product image link */}
        <Link to={`/products/${product._id}`}>
          <img 
            src={product.images[0] || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'} 
            alt={product.name} 
          />
        </Link>

        {/* Instant Add-to-Cart Size Selector Overlay */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(5, 5, 5, 0.95)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid var(--border-color)',
          padding: '12px',
          transform: addingSizeActive ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        }} className="size-selector-overlay">
          <p style={{
            fontSize: '9px',
            fontFamily: 'var(--font-accent)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: 'var(--text-secondary)',
            marginBottom: '8px',
            textAlign: 'center'
          }}>
            Select Size
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            {product.sizes && product.sizes.map(size => {
              const sizeStock = product.sizes_stock ? (product.sizes_stock[size] ?? 0) : 10;
              const isOutOfStock = sizeStock === 0;

              return (
                <button
                  key={size}
                  disabled={isOutOfStock}
                  onClick={() => handleSizeClick(size)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: 'transparent',
                    border: isOutOfStock ? '1px dashed var(--border-color)' : '1px solid var(--border-color)',
                    color: isOutOfStock ? 'var(--text-muted)' : '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                    opacity: isOutOfStock ? 0.35 : 1,
                    textDecoration: isOutOfStock ? 'line-through' : 'none',
                    transition: 'var(--transition-smooth)'
                  }}
                  className={isOutOfStock ? "" : "size-btn"}
                  title={isOutOfStock ? `${size} Out of Stock` : `${sizeStock} left`}
                >
                  {size}
                </button>
              );
            })}
          </div>
          <button 
            onClick={() => setAddingSizeActive(false)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--alert-danger)',
              fontSize: '10px',
              fontFamily: 'var(--font-accent)',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'block',
              margin: '8px auto 0 auto'
            }}
          >
            Cancel
          </button>
        </div>

        {/* Success Alert bubble */}
        {successMsg && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 3
          }}>
            <i className="fa-solid fa-circle-check" style={{ color: 'var(--gold-primary)', fontSize: '28px', marginBottom: '8px' }}></i>
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-accent)', letterSpacing: '1px', textTransform: 'uppercase' }}>ADDED TO BAG</span>
          </div>
        )}

      </div>

      <div className="info">
        <span className="category">{product.category}</span>
        <Link to={`/products/${product._id}`}>
          <h3 className="name">{product.name}</h3>
        </Link>
        
        {/* Star Rating display */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '12px' }}>
          <div style={{ color: 'var(--gold-primary)', fontSize: '10px' }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <i 
                key={i} 
                className={i < Math.round(product.ratings || 0) ? "fa-solid fa-star" : "fa-regular fa-star"}
                style={{ marginRight: '2px' }}
              ></i>
            ))}
          </div>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>({product.numReviews})</span>
        </div>

        <div className="price-row">
          {isSale ? (
            <>
              <span className="price">₹{product.salePrice}</span>
              <span className="old-price">₹{product.price}</span>
            </>
          ) : (
            <span className="price">₹{product.price}</span>
          )}

          {/* Regular Hover Add Button */}
          {!addingSizeActive && (
            <button
              onClick={() => setAddingSizeActive(true)}
              style={{
                marginLeft: 'auto',
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '15px',
                cursor: 'pointer',
                padding: '5px'
              }}
              title="Add to Bag"
              className="quick-add-cart-trigger"
            >
              <i className="fa-solid fa-cart-plus hover-gold"></i>
            </button>
          )}
        </div>
      </div>

      <style>{`
        .size-btn:hover {
          border-color: var(--gold-primary) !important;
          color: var(--gold-primary) !important;
          background-color: rgba(212,175,55,0.05) !important;
        }
        .quick-add-cart-trigger:hover i {
          color: var(--gold-primary);
        }
      `}</style>
    </div>
  );
}
