import mongoose from 'mongoose';
import Admin from '../models/Admin.js';

let mongodInstance = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tark_safety';

  try {
    // Try connecting to configured MongoDB instance (e.g. Atlas or local MongoDB service)
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log('MongoDB connected successfully');
    await checkAndAutoSeed();
    return;
  } catch (err) {
    console.log('External MongoDB not detected on port 27017. Starting embedded MongoDB engine...');
  }

  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');

    mongodInstance = await MongoMemoryServer.create();
    const embeddedUri = mongodInstance.getUri();
    await mongoose.connect(embeddedUri);
    console.log('Embedded MongoDB engine connected successfully');
    await checkAndAutoSeed();
  } catch (embeddedErr) {
    console.error('Failed to start embedded MongoDB:', embeddedErr);
    throw embeddedErr;
  }
}

async function checkAndAutoSeed() {
  try {
    const count = await Admin.countDocuments();
    if (count === 0) {
      console.log('New database detected. Running initial auto-seed...');
      const { runSeed } = await import('../seed/seed.js');
      await runSeed(false);
    }
  } catch (e) {
    console.warn('Auto-seed check note:', e.message);
  }
}

export async function disconnectDB() {
  try {
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
  } catch {}
}

process.on('SIGINT', async () => {
  await disconnectDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectDB();
  process.exit(0);
});



