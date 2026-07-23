import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartItems, wishlistItems } = useCart();
  const { theme, toggleTheme } = useTheme();
  
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const totalCartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <header className="glass-panel" style={{
      position: 'sticky',
      top: 0,
      width: '100%',
      zIndex: 100,
      borderBottom: '1px solid var(--border-color)',
      padding: '15px 0'
    }}>
      <div className="container flex justify-between align-center" style={{ position: 'relative' }}>
        
        {/* Mobile Toggle Pin */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            fontSize: '20px',
            cursor: 'pointer',
            display: 'none',
            padding: '5px'
          }}
          className="mobile-toggle-btn"
        >
          <i className={mobileMenuOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"}></i>
        </button>

        {/* Brand Luxury Logo */}
        <Link to="/" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '23px',
            fontWeight: 700,
            letterSpacing: '3px',
            color: 'var(--text-primary)',
            lineHeight: 1
          }}>
            TEXVOR
          </span>
          <span style={{
            fontFamily: 'var(--font-accent)',
            fontSize: '8px',
            color: 'var(--gold-primary)',
            letterSpacing: '4px',
            marginTop: '3px',
            textTransform: 'uppercase'
          }}>
            Menszone
          </span>
        </Link>

        {/* Main Links */}
        <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`} style={{
          display: 'flex',
          gap: '30px',
          fontFamily: 'var(--font-accent)',
          fontSize: '11px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '1.5px'
        }}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover-gold">Home</Link>
          <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="hover-gold">All Apparel</Link>
          <Link to="/products?category=Shirts" onClick={() => setMobileMenuOpen(false)} className="hover-gold">Shirts</Link>
          <Link to="/products?category=T-Shirts" onClick={() => setMobileMenuOpen(false)} className="hover-gold">T-Shirts</Link>
          <Link to="/products?category=Jeans" onClick={() => setMobileMenuOpen(false)} className="hover-gold">Jeans</Link>
          <Link to="/products?category=Hoodies" onClick={() => setMobileMenuOpen(false)} className="hover-gold">Hoodies</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="hover-gold">About</Link>
        </nav>

        {/* Utility Icon Slots */}
        <div className="flex align-center gap-20" style={{ fontSize: '16px', color: 'var(--text-primary)' }}>
          
          {/* Slide Search bar */}
          <div style={{ display: 'flex', alignCenter: 'center', position: 'relative' }}>
            {searchOpen && (
              <form onSubmit={handleSearchSubmit} style={{
                position: 'absolute',
                right: '30px',
                top: '-8px',
                zIndex: 10
              }}>
                <input 
                  type="text" 
                  placeholder="AI Smart Search..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--gold-primary)',
                    color: 'var(--text-primary)',
                    padding: '6px 12px',
                    fontSize: '12px',
                    borderRadius: '20px',
                    width: '180px'
                  }}
                  autoFocus
                />
              </form>
            )}
            <button 
              onClick={() => setSearchOpen(!searchOpen)} 
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', outline: 'none' }}
              title="Smart Search"
            >
              <i className="fa-solid fa-magnifying-glass hover-gold"></i>
            </button>
          </div>

          {/* Theme toggler */}
          <button 
            onClick={toggleTheme} 
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            {theme === 'dark' ? (
              <i className="fa-solid fa-sun hover-gold"></i>
            ) : (
              <i className="fa-solid fa-moon hover-gold"></i>
            )}
          </button>

          {/* Wishlist Pin */}
          <Link to="/wishlist" style={{ position: 'relative' }} title="Wishlist">
            <i className="fa-regular fa-heart hover-gold"></i>
            {wishlistItems.length > 0 && (
              <span className="nav-badge">{wishlistItems.length}</span>
            )}
          </Link>

          {/* Cart Bag Pin */}
          <Link to="/cart" style={{ position: 'relative' }} title="Shopping Cart">
            <i className="fa-solid fa-bag-shopping hover-gold"></i>
            {totalCartCount > 0 && (
              <span className="nav-badge badge-gold">{totalCartCount}</span>
            )}
          </Link>

          {/* Profile User Dropdown */}
          {user ? (
            <div className="profile-dropdown-container" style={{ position: 'relative' }}>
              <Link to="/dashboard" className="profile-trigger flex align-center" style={{ gap: '6px' }} title="User Profile">
                <i className="fa-regular fa-user hover-gold"></i>
              </Link>
            </div>
          ) : (
            <Link to="/login" title="Login / Register">
              <i className="fa-regular fa-user hover-gold"></i>
            </Link>
          )}

        </div>
      </div>

      {/* Styled Embed for Navbar overrides */}
      <style>{`
        .hover-gold:hover {
          color: var(--gold-primary);
        }
        .nav-badge {
          position: absolute;
          top: -8px;
          right: -10px;
          background-color: var(--alert-danger);
          color: #fff;
          font-size: 8px;
          padding: 2px 5px;
          border-radius: 50%;
          font-weight: 700;
          font-family: var(--font-body);
        }
        .badge-gold {
          background-color: var(--gold-primary);
          color: var(--black);
        }
        .nav-links a {
          position: relative;
          padding: 5px 0;
        }
        .nav-links a::after {
          content: '';
          position: absolute;
          width: 0;
          height: 1px;
          bottom: 0;
          left: 0;
          background-color: var(--gold-primary);
          transition: var(--transition-smooth);
        }
        .nav-links a:hover::after {
          width: 100%;
        }
        @media(max-width: 900px) {
          .mobile-toggle-btn {
            display: block !important;
          }
          .nav-links {
            display: none !important;
            position: absolute;
            top: 50px;
            left: -15px;
            right: -15px;
            flex-direction: column;
            background-color: var(--bg-surface);
            padding: 20px;
            gap: 15px !important;
            border-bottom: 1px solid var(--border-color);
            box-shadow: var(--shadow-premium);
          }
          .nav-links.mobile-open {
            display: flex !important;
          }
        }
      `}</style>
    </header>
  );
}
