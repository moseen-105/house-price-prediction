import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState('login'); // login | register
  const redirect = searchParams.get('redirect') || '/dashboard';

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState(localStorage.getItem('rememberedCustomerEmail') || '');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [rememberedName, setRememberedName] = useState(localStorage.getItem('rememberedCustomerName') || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        logout();
        setErrorMsg('Admins must sign in via the dedicated Admin Console.');
      } else {
        navigate(redirect);
      }
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (activeTab === 'login') {
      const res = await login(email, password);
      if (res.success) {
        if (res.user && res.user.role === 'admin') {
          logout();
          setErrorMsg('Admins are restricted from signing in via the Customer Login page.');
        } else {
          navigate(redirect);
        }
      } else {
        setErrorMsg(res.message || 'Login details invalid. Check parameters');
      }
    } else {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match');
        setLoading(false);
        return;
      }

      const res = await register(name, email, password, phone);
      if (!res.success) {
        setErrorMsg(res.message || 'Registration details failed. Email may already be registered');
      }
    }

    setLoading(false);
  };

  const handleGoogleLoginClick = () => {
    setErrorMsg('');
    setLoading(true);
    
    // Simulate premium OAuth handshake
    setTimeout(() => {
      const googleUser = {
        _id: 'mock_google_usr_' + Date.now(),
        name: 'Google Sandbox Customer',
        email: 'google.user@gmail.com',
        role: 'customer',
        phone: '+91 98765 43210',
        addresses: []
      };
      
      const mockJwt = 'mock_jwt_token_for_customer';
      localStorage.setItem('token', mockJwt);
      localStorage.setItem('localUser', JSON.stringify(googleUser));
      
      // Reload page to pick up new session immediately
      window.location.reload();
    }, 1500);
  };

  return (
    <div className="container" style={{ padding: '80px 10px', minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      
      <div className="fk-login-container">
        
        {/* Left Banner: Flipkart Blue style */}
        <div className="fk-left-banner">
          <div>
            <h2 className="fk-left-title">
              {activeTab === 'login' ? 'Login' : "Looks like you're new here!"}
            </h2>
            <p className="fk-left-desc">
              {activeTab === 'login' 
                ? 'Get access to your Orders, Wishlist and Recommendations' 
                : 'Sign up with your details to get started'}
            </p>
          </div>
          
          {/* Custom inline vector illustration representing Texvor Laptop shop */}
          <svg width="200" height="150" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ alignSelf: 'center', width: '200px', height: '120px', marginTop: 'auto' }}>
            <rect x="30" y="40" width="140" height="85" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <rect x="36" y="46" width="128" height="66" rx="2" fill="#0f172a" />
            <path d="M10 125H190L175 135H25L10 125Z" fill="#64748b" />
            <rect x="85" y="127" width="30" height="3" rx="1.5" fill="#cbd5e1" />
            <circle cx="100" cy="75" r="16" fill="rgba(251, 191, 36, 0.15)" />
            <path d="M100 65C97.5 65 95 67.5 95 70C95 72.5 97.5 75 100 75C102.5 75 103 78 100 80C92 83 75 89 75 91C75 92 76 93 78 93H122C124 93 125 92 125 91C125 89 108 83 100 80C97 78 97.5 75 100 75C102.5 75 105 72.5 105 70C105 67.5 102.5 65 100 65Z" fill="#fbbf24" />
            <path d="M165 30C165 24.5 160.5 20 155 20C154.5 20 154 20 153.5 20.2C150.8 16.5 146.2 14 141 14C132.2 14 125 21.2 125 30C125 30.5 125 31 125.1 31.5C122.2 33 120 36.2 120 40C120 45.5 124.5 50 130 50H165C170.5 50 175 45.5 175 40C175 35.2 170.8 31.2 165 30Z" fill="rgba(56, 189, 248, 0.25)" />
          </svg>
        </div>

        {/* Right Panel: White Form panel */}
        <div className="fk-right-panel">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              
              {rememberedName && activeTab === 'login' && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: '12px 16px',
                  marginBottom: '20px',
                  borderRadius: '2px'
                }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#2874f0',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '13px'
                  }}>
                    {rememberedName.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: '9px', color: '#64748b', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Welcome Back</span>
                    <strong style={{ fontSize: '13px', color: '#0f172a' }}>{rememberedName}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('rememberedCustomerEmail');
                      localStorage.removeItem('rememberedCustomerName');
                      setRememberedName('');
                      setEmail('');
                    }}
                    style={{
                      marginLeft: 'auto',
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '10px',
                      fontFamily: 'var(--font-accent)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                    title="Use another account"
                  >
                    Switch
                  </button>
                </div>
              )}

              {activeTab === 'register' && (
                <>
                  <div className="fk-form-group">
                    <input
                      type="text"
                      className="fk-input"
                      required
                      placeholder=" "
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <label className="fk-label">Enter Full Name</label>
                  </div>
                  
                  <div className="fk-form-group">
                    <input
                      type="text"
                      className="fk-input"
                      required
                      placeholder=" "
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <label className="fk-label">Enter Mobile number</label>
                  </div>
                </>
              )}

              <div className="fk-form-group">
                <input
                  type="text"
                  className="fk-input"
                  required
                  placeholder=" "
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <label className="fk-label">{activeTab === 'login' ? 'Enter Email/Mobile number' : 'Enter Email'}</label>
              </div>

              <div className="fk-form-group">
                <input
                  type="password"
                  className="fk-input"
                  required
                  placeholder=" "
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <label className="fk-label">Enter Password</label>
              </div>

              {activeTab === 'register' && (
                <div className="fk-form-group">
                  <input
                    type="password"
                    className="fk-input"
                    required
                    placeholder=" "
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <label className="fk-label">Confirm Password</label>
                </div>
              )}

              <p className="fk-policy-text">
                By continuing, you agree to Texvor's <a href="#">Terms of Use</a> and <a href="#">Privacy Policy</a>.
              </p>

              {errorMsg && (
                <p style={{
                  color: '#ef4444',
                  fontSize: '12px',
                  backgroundColor: '#fef2f2',
                  padding: '10px',
                  border: '1px solid #fee2e2',
                  borderRadius: '2px',
                  marginBottom: '15px'
                }}>
                  {errorMsg}
                </p>
              )}
            </div>

            <div>
              <button
                type="submit"
                className="fk-orange-btn"
                disabled={loading}
              >
                {loading ? 'PROCESSING...' : (activeTab === 'login' ? 'Login' : 'CONTINUE')}
              </button>

              {activeTab === 'login' ? (
                <>
                  <button
                    type="button"
                    onClick={handleGoogleLoginClick}
                    className="fk-white-btn"
                    disabled={loading}
                  >
                    <i className="fa-brands fa-google" style={{ color: '#EA4335', marginRight: '8px' }}></i>
                    Continue with Google
                  </button>

                  <span 
                    onClick={() => { setActiveTab('register'); setErrorMsg(''); }} 
                    className="fk-switch-link"
                  >
                    New to Texvor? Create an account
                  </span>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
                  className="fk-white-btn"
                >
                  Existing User? Log in
                </button>
              )}
            </div>

          </form>
        </div>

      </div>

      <style>{`
        .fk-login-container {
          display: flex;
          width: 850px;
          min-height: 528px;
          background-color: #fff;
          border-radius: 4px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          overflow: hidden;
        }
        .fk-left-banner {
          width: 40%;
          background-color: #2874f0;
          padding: 40px 33px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: left;
          position: relative;
        }
        .fk-left-title {
          color: #fff;
          font-family: var(--font-heading), sans-serif;
          font-size: 28px;
          font-weight: 550;
          line-height: 1.2;
          letter-spacing: 0.5px;
        }
        .fk-left-desc {
          color: #dbdbdb;
          font-size: 15px;
          margin-top: 16px;
          line-height: 1.5;
          font-weight: 400;
        }
        .fk-right-panel {
          width: 60%;
          padding: 50px 48px;
          background-color: #fff;
          text-align: left;
        }
        .fk-form-group {
          position: relative;
          margin-top: 15px;
          margin-bottom: 20px;
        }
        .fk-input {
          border: none !important;
          border-bottom: 1px solid #e0e0e0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          padding: 10px 0 !important;
          width: 100% !important;
          font-size: 15px !important;
          color: #212121 !important;
          outline: none !important;
          box-shadow: none !important;
          transition: border-color 0.2s;
        }
        .fk-input:focus {
          border-bottom: 2px solid #2874f0 !important;
        }
        .fk-label {
          position: absolute;
          left: 0;
          top: 10px;
          color: #878787;
          font-size: 15px;
          pointer-events: none;
          transition: all 0.2s ease;
        }
        .fk-input:focus ~ .fk-label,
        .fk-input:not(:placeholder-shown) ~ .fk-label {
          top: -15px;
          font-size: 12px;
          color: #2874f0;
        }
        .fk-policy-text {
          color: #878787;
          font-size: 12px;
          line-height: 1.4;
          margin: 15px 0 20px 0;
          text-align: left;
        }
        .fk-policy-text a {
          color: #2874f0;
          text-decoration: none;
        }
        .fk-policy-text a:hover {
          text-decoration: underline;
        }
        .fk-orange-btn {
          width: 100%;
          height: 48px;
          background-color: #fb641b;
          color: #fff;
          font-size: 15px;
          font-weight: 550;
          border: none;
          border-radius: 2px;
          box-shadow: 0 1px 2px 0 rgba(0,0,0,0.2);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: background-color 0.2s;
        }
        .fk-orange-btn:hover {
          background-color: #f3580b;
        }
        .fk-orange-btn:disabled {
          background-color: #ffc2a6;
          cursor: not-allowed;
        }
        .fk-switch-link {
          color: #2874f0;
          font-size: 14px;
          font-weight: 550;
          cursor: pointer;
          text-decoration: none;
          text-align: center;
          display: block;
          margin-top: 25px;
        }
        .fk-switch-link:hover {
          text-decoration: underline;
        }
        .fk-white-btn {
          width: 100%;
          height: 48px;
          background-color: #fff;
          color: #2874f0;
          font-size: 15px;
          font-weight: 550;
          border: 1px solid #e0e0e0;
          border-radius: 2px;
          box-shadow: 0 1px 2px 0 rgba(0,0,0,0.1);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 15px;
          transition: box-shadow 0.2s;
        }
        .fk-white-btn:hover {
          box-shadow: 0 2px 4px 0 rgba(0,0,0,0.15);
        }
        @media(max-width: 900px) {
          .fk-login-container {
            flex-direction: column;
            width: 100%;
            min-height: auto;
          }
          .fk-left-banner {
            width: 100%;
            padding: 30px 24px;
            gap: 20px;
          }
          .fk-left-banner svg {
            display: none;
          }
          .fk-right-panel {
            width: 100%;
            padding: 30px 24px;
          }
        }
      `}</style>

    </div>
  );
}
