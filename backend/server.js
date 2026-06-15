import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import pool from './config/database.js'; // Adjust path if needed

import { URL } from './models/URL.js';
import { Visit } from './models/Visit.js';
import { parseUserAgent } from './utils/userAgent.js';

import authRoutes from './routes/authRoutes.js';
import urlRoutes from './routes/urlRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

import { errorHandler, notFound } from './middleware/error.js';

// Load .env from project root when running from the backend folder
const rootEnv = path.resolve(process.cwd(), '..', '.env');

if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const app = express();

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5174'
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true
  })
);

app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/url', urlRoutes);
app.use('/api/analytics', analyticsRoutes);

// Redirect endpoint with analytics tracking
app.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await URL.findByShortCode(shortCode);

    if (!url) {
      return res.status(404).send('URL not found');
    }

    // Check if URL is expired
    if (url.expiry_date && new Date(url.expiry_date) < new Date()) {
      return res.status(410).send('This URL has expired');
    }

    // Track visit
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'] || '';

    const parsedUA = parseUserAgent(userAgent);

    await Visit.create({
      urlId: url.id,
      ipAddress,
      browser: parsedUA.browser,
      device: parsedUA.device
    });

    // Increment click count
    await URL.incrementClickCount(url.id);

    // Redirect to original URL
    res.redirect(url.original_url);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).send('Internal server error');
  }
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server only after DB connection is verified
const startServer = async () => {
  try {
    const connection = await pool.getConnection();

    console.log('✅ Database connected successfully');
    console.log(`📂 Database: ${process.env.DB_NAME}`);

    connection.release();

    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(
        `✅ Environment: ${process.env.NODE_ENV || 'development'}`
      );
    });
  } catch (error) {
    console.error('❌ Database connection failed');
    console.error(error.message);
    process.exit(1);
  }
};

startServer();