import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && user.role === 'admin') {
      navigate('/admin/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await login(email, password);
    if (res.success) {
      const loggedUser = res.user;
      if (loggedUser && loggedUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        logout();
        setErrorMsg('Access Denied: You do not have administrator clearance permissions.');
      }
    } else {
      setErrorMsg(res.message || 'Access Denied: Invalid administrator credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="container" style={{ padding: '80px 10px', minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      
      <div className="glass-panel" style={{
        width: '450px',
        maxWidth: '100%',
        padding: '40px',
        border: '1px solid var(--gold-primary)',
        animation: 'fadeIn 0.5s ease-out'
      }}>
        
        {/* Brand visual header logos */}
        <div className="text-center" style={{ marginBottom: '35px' }}>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '24px',
            fontWeight: 700,
            letterSpacing: '3px',
            color: '#FFFFFF'
          }}>
            TEXVOR
          </span>
          <span style={{
            fontFamily: 'var(--font-accent)',
            fontSize: '9px',
            color: 'var(--gold-primary)',
            letterSpacing: '4px',
            display: 'block',
            marginTop: '2px',
            textTransform: 'uppercase'
          }}>
            Admin Console Login
          </span>
        </div>

        <h3 style={{
          textAlign: 'center',
          fontFamily: 'var(--font-accent)',
          fontSize: '11px',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: '30px'
        }}>
          System Administrator Authorization
        </h3>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="form-group">
            <label className="form-label">Admin Email Address</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="admin@texvor.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Security Password</label>
            <input
              type="password"
              className="form-input"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {errorMsg && (
            <p style={{
              color: 'var(--alert-danger)',
              fontSize: '11px',
              textAlign: 'center',
              backgroundColor: 'rgba(255, 69, 58, 0.05)',
              padding: '8px',
              border: '1px solid var(--alert-danger)'
            }}>
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="btn-gold"
            disabled={loading}
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
          >
            {loading ? 'AUTHENTICATING...' : 'AUTHORIZE LOGIN'}
          </button>

          {/* Quick Sandbox Admin Login */}
          <div style={{
            marginTop: '25px',
            borderTop: '1px dashed var(--border-color)',
            paddingTop: '20px',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '12px' }}>
              Quick Developer Access
            </span>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@texvor.com');
                setPassword('adminpassword123');
              }}
              className="btn-outline"
              style={{ width: '100%', padding: '10px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', borderColor: 'var(--gold-primary)', color: 'var(--gold-primary)' }}
            >
              <i className="fa-solid fa-user-gear" style={{ marginRight: '8px' }}></i>Login as Sandbox Admin
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
