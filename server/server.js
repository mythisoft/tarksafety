import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, isDbConnected } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import userRoutes from './routes/userRoutes.js';
import settingRoutes from './routes/settingRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import partnerRoutes from './routes/partnerRoutes.js';
import aboutRoutes from './routes/aboutRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5055;

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        origin === 'http://localhost:5173' ||
        origin === 'http://localhost:5174' ||
        /\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'TARK SAFETY API',
    database: isDbConnected() ? 'mongodb' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  if (!isDbConnected()) {
    return res.status(503).json({ message: 'Database unavailable' });
  }
  return next();
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/partner-brands', partnerRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/about', aboutRoutes);
app.use('/api/upload', uploadRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '..', 'client', 'dist');

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      status: 'ok',
      service: 'TARK SAFETY API',
      database: isDbConnected() ? 'mongodb' : 'disconnected',
      health: '/api/health',
    });
  });
}

const startServer = async () => {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`TARK SAFETY server running on http://localhost:${PORT}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Update PORT in server/.env and client/vite.config.js.`);
      process.exit(1);
    }
    throw err;
  });
};

startServer();
