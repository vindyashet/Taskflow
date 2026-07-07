const mongoose = require('mongoose');

const dbConfig = {
  isConnected: false,
  isFallback: false,
};

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️ MONGODB_URI not found in .env. Falling back to local file database.');
    dbConfig.isFallback = true;
    return dbConfig;
  }

  try {
    // Attempt Mongoose connection with a 3-second timeout
    mongoose.set('strictQuery', false);
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    dbConfig.isConnected = true;
    console.log('✅ Connected to MongoDB database successfully.');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.warn('⚠️ Falling back to local file database (backend/data/db_fallback.json).');
    dbConfig.isFallback = true;
  }
  return dbConfig;
};

module.exports = { connectDB, dbConfig };
