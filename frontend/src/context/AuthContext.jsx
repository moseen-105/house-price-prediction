import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || '';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get('/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setUser(res.data.data);
        }
      } catch (err) {
        console.warn('[Auth] Server unreachable, using local cached session or mock user credentials');
        const localUser = localStorage.getItem('localUser');
        if (localUser) {
          setUser(JSON.parse(localUser));
          setIsOfflineMode(true);
        } else {
          // Clean up dead session
          localStorage.removeItem('token');
          setToken(null);
        }
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      if (res.data.success) {
        const { token, ...userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('localUser', JSON.stringify(userData));
        setToken(token);
        setUser(userData);
        setIsOfflineMode(false);
        return { success: true, user: userData };
      }
    } catch (err) {
      console.warn('[Auth Login] Server error, attempting offline mock matches');
      
      // Check localStorage for offline registered users list
      let offlineUsersList = [];
      try {
        offlineUsersList = JSON.parse(localStorage.getItem('offlineUsersList') || '[]');
      } catch (e) {}

      const cleanInput = email.toLowerCase().trim();
      const matchedLocal = offlineUsersList.find(
        u => u.email.toLowerCase() === cleanInput || (u.phone && u.phone.replace(/[\s\-\(\)\+]/g, '') === cleanInput.replace(/[\s\-\(\)\+]/g, ''))
      );

      if (matchedLocal && matchedLocal.password === password) {
        const mockJwt = 'mock_jwt_token_for_' + matchedLocal.role;
        localStorage.setItem('token', mockJwt);
        localStorage.setItem('localUser', JSON.stringify(matchedLocal));
        setToken(mockJwt);
        setUser(matchedLocal);
        setIsOfflineMode(true);
        return { success: true, offline: true, user: matchedLocal };
      }

      // Let's support mock authentication for testing immediately
      const demoUsers = {
        'admin@gmail.com': { _id: 'mock_admin', name: 'Texvor Admin (Offline Mode)', email: 'admin@gmail.com', role: 'admin' },
        'customer@gmail.com': { _id: 'mock_customer', name: 'Mohmd Moseen (Offline Mode)', email: 'customer@gmail.com', role: 'customer', phone: '+91 88888 88888', addresses: [{ _id: 'addr_1', name: 'Mohmd Moseen', phone: '+91 88888 88888', street: '12th Luxury Avenue, Banjara Hills', city: 'Hyderabad', state: 'Telangana', postalCode: '500034', isDefault: true }] }
      };

      const matched = demoUsers[email.toLowerCase()];
      if (matched && password.length >= 6) { // basic length check for pass
        const mockJwt = 'mock_jwt_token_for_' + matched.role;
        localStorage.setItem('token', mockJwt);
        localStorage.setItem('localUser', JSON.stringify(matched));
        setToken(mockJwt);
        setUser(matched);
        setIsOfflineMode(true);
        return { success: true, offline: true, user: matched };
      }
      return { success: false, message: err.response?.data?.message || 'Invalid offline or server credentials' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/register', { name, email, password, phone });
      if (res.data.success) {
        const { token, ...userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('localUser', JSON.stringify(userData));
        setToken(token);
        setUser(userData);
        setIsOfflineMode(false);
        return { success: true, user: userData };
      }
    } catch (err) {
      console.warn('[Auth Register] Server error, register user in local state');
      const newUser = { 
        _id: 'mock_usr_' + Date.now(), 
        name, 
        email: email.toLowerCase().trim(), 
        role: 'customer', 
        phone,
        password,
        addresses: []
      };

      // Save to offline user list for persistent logins
      let list = [];
      try {
        list = JSON.parse(localStorage.getItem('offlineUsersList') || '[]');
      } catch (e) {}
      list.push(newUser);
      localStorage.setItem('offlineUsersList', JSON.stringify(list));

      localStorage.setItem('token', 'mock_jwt_registered');
      localStorage.setItem('localUser', JSON.stringify(newUser));
      setToken('mock_jwt_registered');
      setUser(newUser);
      setIsOfflineMode(true);
      return { success: true, offline: true, user: newUser };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    if (user && user.role === 'customer') {
      localStorage.setItem('rememberedCustomerEmail', user.email);
      localStorage.setItem('rememberedCustomerName', user.name);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('localUser');
    setToken(null);
    setUser(null);
    setIsOfflineMode(false);
  };

  const addAddress = async (addrData) => {
    if (isOfflineMode) {
      const updatedUser = { ...user, addresses: [...(user.addresses || []), { ...addrData, _id: 'address_' + Date.now() }] };
      setUser(updatedUser);
      localStorage.setItem('localUser', JSON.stringify(updatedUser));
      return { success: true };
    }
    
    try {
      const res = await axios.post('/api/auth/address', addrData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(prev => ({ ...prev, addresses: res.data.data }));
        return { success: true };
      }
    } catch (error) {
      console.error('[AddAddress Failed]:', error);
      return { success: false, message: error.message };
    }
  };

  const deleteAddress = async (id) => {
    if (isOfflineMode) {
      const updatedUser = { ...user, addresses: (user.addresses || []).filter(a => a._id !== id) };
      setUser(updatedUser);
      localStorage.setItem('localUser', JSON.stringify(updatedUser));
      return { success: true };
    }
    
    try {
      const res = await axios.delete(`/api/auth/address/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(prev => ({ ...prev, addresses: res.data.data }));
        return { success: true };
      }
    } catch (error) {
      console.error('[DeleteAddress Failed]:', error);
      return { success: false, message: error.message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isOfflineMode, login, register, logout, addAddress, deleteAddress }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
