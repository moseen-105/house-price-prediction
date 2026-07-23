import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock fallbacks to guarantee instant runnability
  const fallbackFeatured = [
    { _id: 'fall_1', name: 'Luxury Mandarin Collar Shirt', category: 'Shirts', price: 3499, salePrice: 1999, sizes: ['S', 'M', 'L'], colors: ['White'], images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'], ratings: 4.8, numReviews: 12, isBestSeller: true, stock: 10 },
    { _id: 'fall_2', name: 'Texvor Boxy Oversized Tee', category: 'T-Shirts', price: 1899, salePrice: 999, sizes: ['M', 'L', 'XL'], colors: ['Black'], images: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'], ratings: 4.6, numReviews: 32, isBestSeller: true, stock: 15 },
    { _id: 'fall_6', name: 'Heavyweight Loopback Knit Hoodie', category: 'Hoodies', price: 3799, salePrice: 2299, sizes: ['M', 'L', 'XL'], colors: ['Dark Gray'], images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80'], ratings: 4.5, numReviews: 24, isFeatured: true, stock: 20 },
    { _id: 'fall_7', name: 'Lux Camel Suede Bomber Jacket', category: 'Jackets', price: 7999, salePrice: 4490, sizes: ['S', 'M', 'L'], colors: ['Gold'], images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80'], ratings: 4.9, numReviews: 9, isFeatured: true, stock: 8 }
  ];

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await axios.get('/api/products?limit=4');
        if (res.data.success && res.data.data.length > 0) {
          setFeaturedProducts(res.data.data);
        } else {
          setFeaturedProducts(fallbackFeatured);
        }
      } catch (err) {
        console.warn('[Home] Backend offline, loading detailed fallback products');
        setFeaturedProducts(fallbackFeatured);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const collections = [
    { name: 'LUXE SHIRTS', code: 'Shirts', tag: 'Pure Linen & Tailored Fits', img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80' },
    { name: 'OVERSIZED TEES', code: 'T-Shirts', tag: 'Heavyweight Drop Shoulder', img: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80' },
    { name: 'SELVEDGE DENIM', code: 'Jeans', tag: 'Unprocessed Indigo Seams', img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80' },
    { name: 'UTILITY CARGOS', code: 'Cargo Pants', tag: 'Technical Modular Styling', img: 'https://images.unsplash.com/photo-1517462964-21fdcec3f25b?w=600&auto=format&fit=crop&q=80' }
  ];

  return (
    <div style={{ animation: 'fadeIn 0.6s ease-out' }}>
      
      {/* Editorial Luxury Hero Banner */}
      <section style={{
        position: 'relative',
        height: '92vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.75)), url("https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1600&auto=format&fit=crop&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '0 20px',
        overflow: 'hidden'
      }}>
        {/* Subtle Luxury Gold glow border frames */}
        <div style={{
          position: 'absolute',
          top: '30px',
          left: '30px',
          right: '30px',
          bottom: '30px',
          border: '1px solid rgba(212, 175, 55, 0.15)',
          pointerEvents: 'none'
        }}></div>

        <div className="container" style={{ position: 'relative', zIndex: 5 }}>
          <span style={{
            fontFamily: 'var(--font-accent)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '5px',
            color: 'var(--gold-primary)',
            textTransform: 'uppercase',
            display: 'block',
            marginBottom: '15px'
          }}>
            Texvor Editorial Vol. IV
          </span>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'calc(1.8rem + 3.2vw)',
            lineHeight: '1.15',
            color: '#FFFFFF',
            marginBottom: '20px',
            textTransform: 'uppercase'
          }}>
            Minimalist Structure.<br />
            <span style={{ fontStyle: 'italic', fontFamily: 'var(--font-heading)', color: 'var(--gold-primary)', textTransform: 'lowercase' }}>luxury</span> Tailoring.
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.7)',
            fontSize: '14px',
            maxWidth: '520px',
            marginBottom: '35px',
            lineHeight: '1.8'
          }}>
            Modern shapes meets organic fabrics. Indulge in our curated summer catalog featuring structural silhouettes, heavy premium blends, and matte gold-trimmed detailing.
          </p>
          <div className="flex gap-20">
            <Link to="/products" className="btn-gold">Shop Collection</Link>
            <Link to="/products?category=T-Shirts" className="btn-outline" style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.3)' }}>Discover Oversized</Link>
          </div>
        </div>
      </section>

      {/* Brand Ethos Features banner */}
      <section style={{ padding: '60px 0', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-around', gap: '30px', flexWrap: 'wrap', textAlign: 'center' }}>
          <div style={{ maxWidth: '280px' }}>
            <h4 style={{ fontFamily: 'var(--font-accent)', letterSpacing: '2px', fontSize: '11px', color: 'var(--gold-primary)', marginBottom: '8px', textTransform: 'uppercase' }}>Superior Weaves</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Garments feature custom combed Giza organic linens & high-grade 280 GSM waffle loop cottons.</p>
          </div>
          <div style={{ maxWidth: '280px' }}>
            <h4 style={{ fontFamily: 'var(--font-accent)', letterSpacing: '2px', fontSize: '11px', color: 'var(--gold-primary)', marginBottom: '8px', textTransform: 'uppercase' }}>Structural Patterns</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Carefully designed drape lines crafted to structure shoulders and retain clean minimal edges.</p>
          </div>
          <div style={{ maxWidth: '280px' }}>
            <h4 style={{ fontFamily: 'var(--font-accent)', letterSpacing: '2px', fontSize: '11px', color: 'var(--gold-primary)', marginBottom: '8px', textTransform: 'uppercase' }}>Gold Trim Signature</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Every item houses custom engineered zipper pullers, buttons, or metal tags dipped in micro gold.</p>
          </div>
        </div>
      </section>

      {/* Curated Categories Cards Section */}
      <section style={{ padding: '100px 0' }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '60px' }}>
            <span style={{ fontSize: '10px', color: 'var(--gold-primary)', fontFamily: 'var(--font-accent)', letterSpacing: '4px', textTransform: 'uppercase' }}>Shop by Structure</span>
            <h2 style={{ fontSize: '32px', marginTop: '10px' }}>CURATED SELECTIONS</h2>
            <div style={{ width: '40px', height: '1px', backgroundColor: 'var(--gold-primary)', margin: '20px auto 0 auto' }}></div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '24px'
          }} className="category-block-grid">
            {collections.map((col, i) => (
              <Link 
                to={`/products?category=${col.code}`} 
                key={i} 
                style={{
                  position: 'relative',
                  height: '420px',
                  display: 'flex',
                  alignItems: 'flex-end',
                  overflow: 'hidden',
                  border: '1px solid var(--border-color)',
                  transition: 'var(--transition-smooth)'
                }}
                className="category-card-frame"
              >
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: `linear-gradient(transparent, rgba(0,0,0,0.85)), url(${col.img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                }} className="category-bg-img"></div>

                <div style={{ position: 'relative', padding: '25px', zIndex: 2, width: '100%' }}>
                  <h3 style={{
                    fontFamily: 'var(--font-accent)',
                    fontSize: '15px',
                    fontWeight: 700,
                    letterSpacing: '2px',
                    color: '#FFFFFF',
                    marginBottom: '5px'
                  }}>
                    {col.name}
                  </h3>
                  <span style={{ fontSize: '11px', color: 'var(--gold-primary)' }}>{col.tag}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal Highlight Split section */}
      <section style={{
        backgroundImage: 'linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.85)), url("https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&auto=format&fit=crop&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '120px 0',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)',
        position: 'relative'
      }}>
        <div className="container flex align-center justify-between highlight-split-layout" style={{ flexWrap: 'wrap', gap: '50px' }}>
          <div style={{ maxWidth: '600px' }}>
            <span style={{ color: 'var(--gold-primary)', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '3px', fontFamily: 'var(--font-accent)' }}>Luxury Tailored Collection</span>
            <h2 style={{ fontSize: 'calc(1.5rem + 1.5vw)', margin: '15px 0 25px 0', color: '#FFFF' }}>MANDARIN CROPPED SILHOUETTES</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '13px', marginBottom: '30px' }}>
              Cut from double-weave structured fabrics and accented with custom micro-gold buttons. Designed with dropped shoulder lines and slightly shortened body lengths, this capsule drop offers the ultimate silhouette structure.
            </p>
            <Link to="/products?category=Shirts" className="btn-gold">Shop Capsule Drop</Link>
          </div>
          
          <div style={{
            position: 'relative',
            width: '450px',
            maxWidth: '100%',
            height: '400px',
            border: '1px solid var(--border-color)',
            overflow: 'hidden'
          }}>
            <img 
              src="https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80" 
              alt="Model Selection" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </section>

      {/* Featured / Best Sellers grid */}
      <section style={{ padding: '100px 0' }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '60px' }}>
            <span style={{ fontSize: '10px', color: 'var(--gold-primary)', fontFamily: 'var(--font-accent)', letterSpacing: '4px', textTransform: 'uppercase' }}>Must Have Wardrobe</span>
            <h2 style={{ fontSize: '32px', marginTop: '10px' }}>FEATURED EDITIONS</h2>
            <div style={{ width: '40px', height: '1px', backgroundColor: 'var(--gold-primary)', margin: '20px auto 0 auto' }}></div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', margin: '50px 0' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '32px' }}></i>
            </div>
          ) : (
            <div className="grid-4">
              {featuredProducts.map(prod => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <Link to="/products" className="btn-outline">View All Garments</Link>
          </div>
        </div>
      </section>

      <style>{`
        .category-card-frame:hover {
          border-color: var(--gold-primary) !important;
        }
        .category-card-frame:hover .category-bg-img {
          transform: scale(1.06);
        }
        @media(max-width: 900px) {
          .category-block-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 15px !important;
          }
          .highlight-split-layout {
            flex-direction: column !important;
            text-align: center;
          }
          .highlight-split-layout div {
            margin: auto;
          }
        }
        @media(max-width: 480px) {
          .category-block-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
