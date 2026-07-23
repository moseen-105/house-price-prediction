const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/texvor_menszone', {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });
    console.log(`[DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[DB] MongoDB Connection Error: ${error.message}`);
    console.log('[DB] Working with fallback local DB queries (install local MongoDB or configure MONGO_URI in .env to persist).');
  }
};

module.exports = connectDB;
