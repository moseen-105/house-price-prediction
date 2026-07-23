const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

// Load environment configurations
dotenv.config();

// Verify Supabase Connection Configs
const supabase = require('./config/supabase');
console.log('[Database] Connecting to Supabase Client...');

const app = express();

// Security and utility Middlewares
app.use(helmet({
  contentSecurityPolicy: false // disable CSP during development for easy API calling
}));
app.use(cors());
app.use(express.json());

// Rate limiting to prevent scraping & spam
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 1000, // Limit each IP address to 1000 requests per window
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', apiLimiter);

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Texvor Menszone Premium Fashion Platform Server API is live',
    version: '1.0.0'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Error Handler Message]:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Server] running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;
