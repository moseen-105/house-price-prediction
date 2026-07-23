import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { wishlistItems } = useCart();

  // Offline mock coordinates checks
  const offlineCatalog = [
    { _id: 'fall_1', name: 'Luxury Mandarin Collar Shirt', category: 'Shirts', price: 3499, salePrice: 1999, sizes: ['S', 'M', 'L', 'XL'], colors: ['White', 'Gold'], images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'], ratings: 4.8, numReviews: 12, isBestSeller: true, stock: 10 },
    { _id: 'fall_2', name: 'Texvor Boxy Oversized Tee', category: 'T-Shirts', price: 1899, salePrice: 999, sizes: ['M', 'L', 'XL', 'XXL'], colors: ['Black', 'White', 'Dark Gray'], images: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'], ratings: 4.6, numReviews: 32, isBestSeller: true, stock: 15 },
    { _id: 'fall_3', name: 'Midnight Selvedge Denim Jeans', category: 'Jeans', price: 4999, salePrice: 2999, sizes: ['S', 'M', 'L'], colors: ['Black'], images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80'], ratings: 4.9, numReviews: 8, isBestSeller: true, stock: 12 },
    { _id: 'fall_4', name: 'Technical Gold-Buckle Cargos', category: 'Cargo Pants', price: 3999, salePrice: 2499, sizes: ['M', 'L', 'XL'], colors: ['Dark Gray', 'Black'], images: ['https://images.unsplash.com/photo-1517462964-21fdcec3f25b?w=600&auto=format&fit=crop&q=80'], ratings: 4.4, numReviews: 18, isFeatured: true, stock: 4 },
    { _id: 'fall_5', name: 'Pleated Cropped Smart Trousers', category: 'Trousers', price: 3299, salePrice: 1799, sizes: ['S', 'M', 'L'], colors: ['Black', 'Dark Gray'], images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80'], ratings: 4.7, numReviews: 14, stock: 20 },
    { _id: 'fall_6', name: 'Heavyweight Loopback Knit Hoodie', category: 'Hoodies', price: 3799, salePrice: 2299, sizes: ['M', 'L', 'XL'], colors: ['Black', 'Dark Gray', 'Gold'], images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80'], ratings: 4.5, numReviews: 24, isBestSeller: true, stock: 30 },
    { _id: 'fall_7', name: 'Lux Camel Suede Bomber Jacket', category: 'Jackets', price: 7999, salePrice: 4490, sizes: ['S', 'M', 'L', 'XL'], colors: ['Gold', 'Black'], images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80'], ratings: 4.9, numReviews: 9, isFeatured: true, stock: 8 },
    { _id: 'fall_8', name: 'Minimalist Matte Gold Steel Watch', category: 'Accessories', price: 5999, salePrice: 3499, sizes: ['M'], colors: ['Gold'], images: ['https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=600&auto=format&fit=crop&q=80'], ratings: 4.8, numReviews: 28, isBestSeller: true, stock: 50 }
  ];

  const getOfflineProductsList = () => {
    const saved = localStorage.getItem('offlineProducts');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('offlineProducts', JSON.stringify(offlineCatalog));
    return offlineCatalog;
  };

  // Resolve matching product metadata
  const wishlistedProducts = getOfflineProductsList().filter(p => wishlistItems.includes(p._id));

  return (
    <div className="container" style={{ padding: '60px 10px', minHeight: '80vh', animation: 'fadeIn 0.5s ease-out' }}>
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '32px', textTransform: 'uppercase', marginBottom: '40px' }} className="text-center">
        Saved Lookbook
      </h1>

      {wishlistItems.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          maxWidth: '600px',
          margin: 'auto'
        }}>
          <i className="fa-regular fa-heart" style={{ fontSize: '42px', color: 'var(--text-muted)', marginBottom: '20px' }}></i>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', marginBottom: '10px' }}>Your Saved Lookbook is empty</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '25px' }}>Save product styles coordinates while browsing to view collections here.</p>
          <Link to="/products" className="btn-gold">Explore Collections</Link>
        </div>
      ) : (
        <div className="grid-4">
          {wishlistedProducts.map(prod => (
            <ProductCard key={prod._id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
}
