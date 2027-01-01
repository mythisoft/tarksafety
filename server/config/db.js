import mongoose from 'mongoose';

let dbConnected = false;

export const isDbConnected = () => dbConnected;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tark_safety';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    dbConnected = true;
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    dbConnected = false;
    console.warn(`MongoDB connection unavailable (${err.message}). Running with in-memory fallback store.`);
  }
};
