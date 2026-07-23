import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering states
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [size, setSize] = useState(searchParams.get('size') || '');
  const [color, setColor] = useState(searchParams.get('color') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'new');
  const [searchVal, setSearchVal] = useState(searchParams.get('search') || '');
  
  // Semantic search system
  const [smartSearchQuery, setSmartSearchQuery] = useState('');
  const [aiParsedFilterMessage, setAiParsedFilterMessage] = useState('');

  // Fallback offline mock catalog items with updated S, M, L, XL, XXL sizes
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
      numReviews: 12, 
      isBestSeller: true, 
      stock: 50, 
      tags: ['formal', 'party', 'premium', 'linen', 'mandarin'],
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
      images: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&auto=format&fit=crop&q=80'], 
      ratings: 4.6, 
      numReviews: 32, 
      isBestSeller: true, 
      stock: 75, 
      tags: ['streetwear', 'boxy', 'oversized', 'tees', 'waffle'],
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
      numReviews: 8, 
      isBestSeller: true, 
      stock: 65, 
      tags: ['jean', 'midnight', 'raw', 'denim', 'pants'],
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
      numReviews: 18, 
      isFeatured: true, 
      stock: 15, 
      tags: ['cargo', 'pants', 'techwear', 'pockets', 'streetwear'],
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
      numReviews: 14, 
      stock: 50, 
      tags: ['office', 'pleats', 'trousers', 'smart'],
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
      numReviews: 24, 
      isBestSeller: true, 
      stock: 54, 
      tags: ['warm', 'organic', 'hoodie', 'knit'],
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
      numReviews: 9, 
      isFeatured: true, 
      stock: 36, 
      tags: ['bomber', 'winter', 'jacket', 'suede'],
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
      numReviews: 28, 
      isBestSeller: true, 
      stock: 50, 
      tags: ['watch', 'chrono', 'gold', 'accessory'],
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
        console.warn('[Products] Local cache reset required');
      }
    }
    localStorage.setItem('offlineProducts', JSON.stringify(offlineCatalog));
    return offlineCatalog;
  };

  // Align query params from router URL
  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setSize(searchParams.get('size') || '');
    setColor(searchParams.get('color') || '');
    setSort(searchParams.get('sort') || 'new');
    setSearchVal(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      
      const params = {};
      if (category) params.category = category;
      if (size) params.size = size;
      if (color) params.color = color;
      if (sort) params.sort = sort;
      if (searchVal) params.search = searchVal;

      try {
        const res = await axios.get('/api/products', { params });
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.warn('[Products] Server offline, executing local state filter query');
        
        let filtered = [...getOfflineProductsList()];
        
        // Match category
        if (category) {
          filtered = filtered.filter(p => p.category === category);
        }
        // Match size
        if (size) {
          filtered = filtered.filter(p => p.sizes.includes(size));
        }
        // Match color
        if (color) {
          filtered = filtered.filter(p => p.colors.includes(color));
        }
        // Match search query
        if (searchVal) {
          const q = searchVal.toLowerCase();
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(q) || 
            p.description.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.some(t => t.includes(q))
          );
        }
        // Match Sort
        if (sort === 'price_asc') {
          filtered.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
        } else if (sort === 'price_desc') {
          filtered.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
        } else if (sort === 'rating') {
          filtered.sort((a, b) => b.ratings - a.ratings);
        }

        setProducts(filtered);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [category, size, color, sort, searchVal]);

  const handleSmartSearchSubmit = async (e) => {
    e.preventDefault();
    if (!smartSearchQuery.trim()) return;

    setLoading(true);
    setAiParsedFilterMessage('');
    
    // Clear other queries
    setSearchParams({});

    try {
      const res = await axios.post('/api/products/smart-search', { query: smartSearchQuery });
      if (res.data.success) {
        setProducts(res.data.data);
        setAiParsedFilterMessage(`AI Smart Search parsed Filters: ${JSON.stringify(res.data.parsedQuery)}`);
      }
    } catch (err) {
      console.warn('[Smart Search] Server failed, executing offline Client-side AI NLP Parser');
      
      const q = smartSearchQuery.toLowerCase();
      let matchedCategory = '';
      let matchedColor = '';
      let priceLimit = null;
      let matchedSize = '';

      // Match categories
      const categories = ['shirt', 't-shirt', 'jean', 'cargo', 'trouser', 'hoodie', 'jacket', 'watch', 'accessories'];
      for (const cat of categories) {
        if (q.includes(cat)) {
          if (cat === 'shirt') matchedCategory = 'Shirts';
          else if (cat === 't-shirt') matchedCategory = 'T-Shirts';
          else if (cat === 'jean') matchedCategory = 'Jeans';
          else if (cat === 'cargo') matchedCategory = 'Cargo Pants';
          else if (cat === 'trouser') matchedCategory = 'Trousers';
          else if (cat === 'hoodie') matchedCategory = 'Hoodies';
          else if (cat === 'jacket') matchedCategory = 'Jackets';
          else if (cat === 'watch' || cat === 'accessories') matchedCategory = 'Accessories';
          break;
        }
      }

      // Match colors
      const colors = ['black', 'white', 'gold', 'gray', 'grey', 'blue'];
      for (const col of colors) {
        if (q.includes(col)) {
          if (col === 'grey') matchedColor = 'Dark Gray';
          else if (col === 'gray') matchedColor = 'Dark Gray';
          else matchedColor = col.charAt(0).toUpperCase() + col.slice(1);
          break;
        }
      }

      // Match sizes
      const sizes = [' s ', ' m ', ' l ', 'xl', 'xxl'];
      for (const sz of sizes) {
        if (q.includes(sz)) {
          matchedSize = sz.trim().toUpperCase();
          break;
        }
      }

      // Match priceunder limit codes
      const priceMatch = q.match(/(?:under|below|less than|within)\s*(?:rs\.?|₹|inr)?\s*(\d+)/i);
      if (priceMatch && priceMatch[1]) {
        priceLimit = parseInt(priceMatch[1], 10);
      }

      // Filter local catalog based on parsed attributes
      let filtered = [...getOfflineProductsList()];
      const details = [];

      if (matchedCategory) {
        filtered = filtered.filter(p => p.category === matchedCategory);
        details.push(`Category: "${matchedCategory}"`);
      }
      if (matchedColor) {
        filtered = filtered.filter(p => p.colors.includes(matchedColor));
        details.push(`Color: "${matchedColor}"`);
      }
      if (matchedSize) {
        filtered = filtered.filter(p => p.sizes.includes(matchedSize));
        details.push(`Size: "${matchedSize}"`);
      }
      if (priceLimit) {
        filtered = filtered.filter(p => (p.salePrice || p.price) <= priceLimit);
        details.push(`Price: <= ₹${priceLimit}`);
      }

      // If no NLP match, fallback to substring match
      if (details.length === 0) {
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
        details.push(`Word Index: "${smartSearchQuery}"`);
      }

      setProducts(filtered);
      setAiParsedFilterMessage(`Offline AI Natural Language query parsed as: [${details.join(' and ')}]`);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchParams({});
    setSmartSearchQuery('');
    setAiParsedFilterMessage('');
  };

  return (
    <div className="container" style={{ padding: '40px 10px', minHeight: '80vh', animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Top Banner & Clever Search Fields */}
      <div style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        padding: '30px',
        marginBottom: '40px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', color: 'var(--text-primary)', textTransform: 'uppercase' }}>
              TEXVOR APPAREL
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '5px' }}>
              Showing {products.length} garments calculated by luxury aesthetics metrics
            </p>
          </div>
          
          {/* Smart NLP Search Form Box */}
          <form 
            onSubmit={handleSmartSearchSubmit} 
            style={{
              display: 'flex',
              width: '450px',
              maxWidth: '100%',
              gap: '10px'
            }}
          >
            <input
              type="text"
              placeholder="AI SMART SEARCH: e.g. 'black shirt under 2000' or 'oversized tee'"
              value={smartSearchQuery}
              onChange={(e) => setSmartSearchQuery(e.target.value)}
              style={{
                flexGrow: 1,
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                padding: '10px 16px',
                fontSize: '12px'
              }}
            />
            <button type="submit" className="btn-gold" style={{ padding: '8px 16px', fontSize: '11px', letterSpacing: '1px' }}>
              Ask AI
            </button>
          </form>
        </div>

        {/* AI parsed notification alert */}
        {aiParsedFilterMessage && (
          <div style={{
            marginTop: '20px',
            backgroundColor: 'rgba(212, 175, 55, 0.05)',
            borderLeft: '2px solid var(--gold-primary)',
            padding: '10px 15px',
            fontSize: '11px',
            fontFamily: 'var(--font-accent)',
            color: 'var(--gold-primary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span><i className="fa-solid fa-wand-magic-sparkles" style={{ marginRight: '8px' }}></i>{aiParsedFilterMessage}</span>
            <button 
              onClick={handleClearFilters}
              style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', cursor: 'pointer', fontSize: '10px', textDecoration: 'underline' }}
            >
              Clear AI Query
            </button>
          </div>
        )}
      </div>

      {/* Main Filter + Products Grid Layout */}
      <div style={{ display: 'flex', gap: '30px' }} className="products-page-layout">
        
        {/* Left Side Filter bar */}
        <aside className="products-sidebar" style={{
          width: '260px',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '30px'
        }}>
          
          {/* Header */}
          <div className="flex justify-between align-center" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <h4 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '12px' }}>
              Filter Apparel
            </h4>
            <button 
              onClick={handleClearFilters}
              style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', fontSize: '11px', cursor: 'pointer' }}
            >
              Reset
            </button>
          </div>

          {/* Categories select checklist */}
          <div>
            <h5 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>Category</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Shirts', 'T-Shirts', 'Jeans', 'Cargo Pants', 'Trousers', 'Hoodies', 'Jackets', 'Accessories'].map(cat => (
                <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: category === cat ? 'var(--gold-primary)' : 'var(--text-primary)', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="category"
                    checked={category === cat}
                    onChange={() => setSearchParams({ category: cat, size, color, sort, search: searchVal })}
                    style={{ accentColor: 'var(--gold-primary)' }}
                  />
                  {cat}
                </label>
              ))}
            </div>
          </div>

          {/* Sizing list */}
          <div>
            <h5 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>Size selection</h5>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['S', 'M', 'L', 'XL', 'XXL'].map(sz => (
                <button
                  key={sz}
                  onClick={() => setSearchParams({ category, size: size === sz ? '' : sz, color, sort, search: searchVal })}
                  style={{
                    width: '35px',
                    height: '35px',
                    backgroundColor: size === sz ? 'var(--gold-primary)' : 'transparent',
                    color: size === sz ? 'var(--black)' : 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                    fontSize: '11px',
                    fontWeight: 650,
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Colors palette */}
          <div>
            <h5 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>Color</h5>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['Black', 'White', 'Gold', 'Dark Gray', 'Navy Blue', 'Silver'].map(col => (
                <button
                  key={col}
                  onClick={() => setSearchParams({ category, size, color: color === col ? '' : col, sort, search: searchVal })}
                  style={{
                    backgroundColor: 'transparent',
                    color: 'var(--text-primary)',
                    border: color === col ? '1px solid var(--gold-primary)' : '1px solid var(--border-color)',
                    fontSize: '10px',
                    fontFamily: 'var(--font-accent)',
                    padding: '6px 12px',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          {/* Sort pricing */}
          <div>
            <h5 style={{ fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px' }}>Sort options</h5>
            <select
              value={sort}
              onChange={(e) => setSearchParams({ category, size, color, sort: e.target.value, search: searchVal })}
              style={{
                width: '100%',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                padding: '10px',
                fontSize: '12px'
              }}
            >
              <option value="new">New Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Rating</option>
            </select>
          </div>

        </aside>

        {/* Right Side Products Grid */}
        <main style={{ flexGrow: 1 }}>
          
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '36px' }}></i>
            </div>
          ) : products.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '100px 20px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)'
            }}>
              <i className="fa-solid fa-magnifying-glass-chart" style={{ fontSize: '42px', color: 'var(--text-muted)', marginBottom: '20px' }}></i>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', marginBottom: '10px' }}>No Apparel Matches Found</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '400px', margin: 'auto' }}>
                We couldn't match your filters. Try clearing inputs or inputting a shorter smart search query!
              </p>
              <button onClick={handleClearFilters} className="btn-gold" style={{ marginTop: '20px' }}>Reset Catalog</button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px'
            }} className="products-grid-container">
              {products.map(prod => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          )}

        </main>
      </div>

      <style>{`
        @media(max-width: 900px) {
          .products-page-layout {
            flex-direction: column !important;
          }
          .products-sidebar {
            width: 100% !important;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 30px;
          }
        }
        @media(max-width: 768px) {
          .products-grid-container {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 15px !important;
          }
        }
        @media(max-width: 480px) {
          .products-grid-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
