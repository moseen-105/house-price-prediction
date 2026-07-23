import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Navigation Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';

// Pages Templates
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';

// Protected Route Guard for Customers / General Authorized Users
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  console.log('[PrivateRoute Guard Debug] Active User Profile:', user, '| Loader active:', loading);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '42px' }}></i>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'admin') {
    return (
      <div style={{ padding: '100px 20px', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <i className="fa-solid fa-circle-xmark" style={{ color: 'var(--alert-danger)', fontSize: '56px', marginBottom: '20px' }}></i>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--alert-danger)', fontSize: '32px', letterSpacing: '1px', textTransform: 'uppercase' }}>Access Denied</h2>
        <p style={{ marginTop: '12px', color: 'var(--text-secondary)', maxWidth: '450px', fontSize: '14px', lineHeight: '1.6' }}>
          Administrators are restricted from accessing client profile dashboards.
        </p>
        <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
          <button onClick={() => window.location.href = '/admin/dashboard'} className="btn-gold" style={{ padding: '12px 30px' }}>Admin Dashboard</button>
          <button 
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('localUser');
              window.location.href = '/login';
            }} 
            style={{ 
              padding: '12px 30px', 
              backgroundColor: 'transparent', 
              border: '1px solid var(--border-color)', 
              color: '#FFF', 
              cursor: 'pointer', 
              fontFamily: 'var(--font-accent)', 
              textTransform: 'uppercase', 
              fontSize: '11px', 
              letterSpacing: '1px' 
            }}
          >
            Customer Login
          </button>
        </div>
      </div>
    );
  }

  return children;
};

// Protected Route Guard for Admin Only
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  console.log('[AdminRoute Guard Debug] Active User Profile:', user, '| Loader active:', loading);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ color: 'var(--gold-primary)', fontSize: '42px' }}></i>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div style={{ padding: '100px 20px', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <i className="fa-solid fa-circle-xmark" style={{ color: 'var(--alert-danger)', fontSize: '56px', marginBottom: '20px' }}></i>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--alert-danger)', fontSize: '32px', letterSpacing: '1px', textTransform: 'uppercase' }}>Access Denied</h2>
        <p style={{ marginTop: '12px', color: 'var(--text-secondary)', maxWidth: '450px', fontSize: '14px', lineHeight: '1.6' }}>
          This section is reserved exclusively for system administrators. Customer profiles do not have authorization to view Root telemetry routes.
        </p>
        <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
          <button onClick={() => window.location.href = '/'} className="btn-gold" style={{ padding: '12px 30px' }}>Return to Storefront</button>
          <button onClick={() => window.location.href = '/login'} style={{ padding: '12px 30px', backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: '#FFF', cursor: 'pointer', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '1px' }}>Sign-In</button>
        </div>
      </div>
    );
  }

  return children;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <Router>
            <AppContent />
          </Router>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      transition: 'var(--transition-smooth)'
    }}>
      
      {/* Header Navbar - Hidden on Admin Console */}
      {!isAdminPage && <Navbar />}
      
      {/* Main Content Workspace viewport */}
      <main style={{ flexGrow: 1, paddingTop: isAdminPage ? '0px' : '80px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          
          {/* Protected Customer Routes */}
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          } />
          
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          
          {/* Protected Admin Routes */}
          <Route path="/admin" element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } />
          <Route path="/admin/dashboard" element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } />
          
          {/* Catch-all redirect to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Float Chatbot widgets - Hidden on Admin Console */}
      {!isAdminPage && <Chatbot />}
      
      {/* Footer navigation info panel - Hidden on Admin Console */}
      {!isAdminPage && <Footer />}

    </div>
  );
}
