const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'TEXVOR_MENSZONE_SECRET_KEY_2026_GOLD');
      
      // Query Supabase table users by authenticated user ID
      const { data: user, error } = await supabase
        .from('users')
        .select('id, name, email, role, phone, addresses')
        .eq('id', decoded.id)
        .single();

      if (error || !user) {
        // Handle in-memory registered user or token payload if DB offline
        if (decoded.email) {
          req.user = {
            _id: decoded.id,
            id: decoded.id,
            name: decoded.name || decoded.email.split('@')[0],
            email: decoded.email,
            role: decoded.role || 'customer',
            phone: decoded.phone || '',
            addresses: decoded.addresses || []
          };
          return next();
        }
        return res.status(401).json({ success: false, message: 'User not found in system database' });
      }

      req.user = {
        _id: user.id,
        id: user.id,
        name: user.name || user.email.split('@')[0],
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        addresses: user.addresses || []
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
