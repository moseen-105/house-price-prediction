const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      // Sandbox bypass check for mock tokens
      if (token.startsWith('mock_jwt_token_for_') || token === 'mock_jwt_registered') {
        const role = token === 'mock_jwt_registered' ? 'customer' : token.split('_').pop();
        req.user = {
          _id: role === 'admin' ? 'mock_admin' : 'mock_customer',
          name: role === 'admin' ? 'Texvor Admin (Offline Mode)' : 'Mohmd Moseen (Offline Mode)',
          email: role === 'admin' ? 'admin@gmail.com' : 'customer@gmail.com',
          role: role,
          addresses: []
        };
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'TEXVOR_MENSZONE_SECRET_KEY_2026_GOLD');
      
      // Query Supabase table users
      const { data: user, error } = await supabase
        .from('users')
        .select('id, name, email, role, phone, addresses')
        .eq('id', decoded.id)
        .single();

      if (error || !user) {
        // Fallback for mock users
        if (decoded.id === 'mock_admin' || decoded.id === 'mock_customer') {
          req.user = {
            _id: decoded.id,
            name: decoded.id === 'mock_admin' ? 'Texvor Admin (Offline Mode)' : 'Mohmd Moseen (Offline Mode)',
            email: decoded.id === 'mock_admin' ? 'admin@gmail.com' : 'customer@gmail.com',
            role: decoded.id === 'mock_admin' ? 'admin' : 'customer',
            addresses: []
          };
          return next();
        }
        return res.status(401).json({ success: false, message: 'User not found in system database' });
      }

      // Map UUID id to mongoose-like _id for frontend compatibility
      req.user = {
        _id: user.id,
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        addresses: user.addresses
      };

      next();
    } catch (error) {
      console.error('[Auth] Token Validation Error:', error);
      res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, adminOnly };
