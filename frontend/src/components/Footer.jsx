import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer style={{
      backgroundColor: '#050505',
      color: '#FFFFFF',
      borderTop: '1px solid var(--border-color)',
      padding: '70px 0 30px 0',
      marginTop: 'auto',
      fontFamily: 'var(--font-body)',
      fontSize: '13px'
    }}>
      <div className="container">
        
        {/* Core Value Assurance Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '30px',
          borderBottom: '1px solid #1a1a1a',
          paddingBottom: '50px',
          marginBottom: '50px'
        }} className="footer-values-grid">
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <i className="fa-solid fa-truck-fast" style={{ fontSize: '24px', color: 'var(--gold-primary)' }}></i>
            <div>
              <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', marginBottom: '2px' }}>Complimentary Delivery</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Free express shipping for orders above ₹1500</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <i className="fa-solid fa-arrow-rotate-left" style={{ fontSize: '24px', color: 'var(--gold-primary)' }}></i>
            <div>
              <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', marginBottom: '2px' }}>7-Day Exchange</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Hassle-free return request collections</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <i className="fa-solid fa-fingerprint" style={{ fontSize: '24px', color: 'var(--gold-primary)' }}></i>
            <div>
              <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', marginBottom: '2px' }}>100% Original Brand</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Premium structural tailoring or money back</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <i className="fa-solid fa-shield-halved" style={{ fontSize: '24px', color: 'var(--gold-primary)' }}></i>
            <div>
              <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', marginBottom: '2px' }}>Secured Checkouts</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Encrypted payments via UPI & major cards</p>
            </div>
          </div>
        </div>

        {/* Links and Subscription Panels */}
        <div className="grid-4" style={{ marginBottom: '60px' }}>
          
          {/* Brand Info */}
          <div>
            <span style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '3px',
              color: '#FFFFFF'
            }}>
              TEXVOR
            </span>
            <span style={{
              fontFamily: 'var(--font-accent)',
              fontSize: '8px',
              color: 'var(--gold-primary)',
              letterSpacing: '4px',
              display: 'block',
              marginTop: '2px',
              textTransform: 'uppercase'
            }}>
              Menszone
            </span>
            <p style={{ color: 'var(--text-muted)', marginTop: '20px', lineHeight: '1.7', fontSize: '12px' }}>
              We curate premium, minimal, and structural luxury fashion items for the modern man. Experience design elegance and unmatched fabrics.
            </p>
            <div style={{ display: 'flex', gap: '15px', marginTop: '20px', fontSize: '16px' }}>
              <a href="#" className="hover-gold" style={{ color: 'var(--text-secondary)' }}><i className="fa-brands fa-instagram"></i></a>
              <a href="#" className="hover-gold" style={{ color: 'var(--text-secondary)' }}><i className="fa-brands fa-x-twitter"></i></a>
              <a href="#" className="hover-gold" style={{ color: 'var(--text-secondary)' }}><i className="fa-brands fa-facebook-f"></i></a>
              <a href="#" className="hover-gold" style={{ color: 'var(--text-secondary)' }}><i className="fa-brands fa-pinterest-p"></i></a>
            </div>
          </div>

          {/* Quick Collection links */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '12px', marginBottom: '20px', color: 'var(--gold-primary)' }}>Collections</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }} className="footer-links">
              <li><Link to="/products?category=Shirts" style={{ color: 'var(--text-secondary)' }} className="hover-white">Luxe Shirts</Link></li>
              <li><Link to="/products?category=T-Shirts" style={{ color: 'var(--text-secondary)' }} className="hover-white">Oversized Tees</Link></li>
              <li><Link to="/products?category=Jeans" style={{ color: 'var(--text-secondary)' }} className="hover-white">Selvedge Denim</Link></li>
              <li><Link to="/products?category=Cargo Pants" style={{ color: 'var(--text-secondary)' }} className="hover-white">Utility Cargo Pants</Link></li>
              <li><Link to="/products?category=Hoodies" style={{ color: 'var(--text-secondary)' }} className="hover-white">Loopback Hoodies</Link></li>
            </ul>
          </div>

          {/* Policy Links */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '12px', marginBottom: '20px', color: 'var(--gold-primary)' }}>Legal & Support</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }} className="footer-links">
              <li><Link to="/contact" style={{ color: 'var(--text-secondary)' }} className="hover-white">Contact Stylists</Link></li>
              <li><Link to="/about" style={{ color: 'var(--text-secondary)' }} className="hover-white">Our Heritage</Link></li>
              <li><Link to="/privacy-policy" style={{ color: 'var(--text-secondary)' }} className="hover-white">Privacy Details</Link></li>
              <li><Link to="/terms" style={{ color: 'var(--text-secondary)' }} className="hover-white">Terms & Conditions</Link></li>
              <li><Link to="/dashboard" style={{ color: 'var(--text-secondary)' }} className="hover-white">Order Trackers</Link></li>
            </ul>
          </div>

          {/* Newsletter Panel */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '12px', marginBottom: '20px', color: 'var(--gold-primary)' }}>Newsletter</h4>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '12px' }}>
              Subscribe to unlock early access, editorial lookbooks, and luxury offers.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="email"
                placeholder="YOUR EMAIL REFERENCE..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  backgroundColor: '#111',
                  border: '1px solid #222',
                  padding: '12px 14px',
                  color: '#fff',
                  fontSize: '11px',
                  letterSpacing: '1px'
                }}
              />
              <button type="submit" className="btn-gold" style={{ padding: '10px', fontSize: '11px' }}>
                {subscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
              </button>
            </form>
          </div>

        </div>

        {/* Copy segment */}
        <div style={{
          borderTop: '1px solid #111',
          paddingTop: '30px',
          display: 'flex',
          justifyContent: 'between',
          alignItems: 'center',
          color: 'var(--text-muted)',
          fontSize: '11px'
        }} className="footer-bottom-row">
          <p>© {new Date().getFullYear()} TEXVOR MENSZONE. Tailored in Style. All Rights Reserved.</p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>INR (₹) India</span>
            <span>Handcrafted in India</span>
          </div>
        </div>

      </div>

      <style>{`
        .hover-white:hover {
          color: #FFF !important;
          transform: translateX(5px);
        }
        .footer-links a {
          display: inline-block;
          transition: var(--transition-smooth);
        }
        @media(max-width: 900px) {
          .footer-values-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          .footer-bottom-row {
            flex-direction: column;
            gap: 15px;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
}
