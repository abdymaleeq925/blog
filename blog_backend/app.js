import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import proxyRoutes from './routes/proxyRoutes.js';
import videoRoutes from './routes/videoRoutes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const createApp = () => {
  const app = express();

  // Render puts one proxy in front of the app; needed for correct client IPs in rate limiting.
  app.set('trust proxy', 1);

  app.use(
    helmet({
      // Images and PDFs are loaded by the frontend from another origin.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (req, res) => res.json({ status: 'ok', message: 'Blog API is running' }));

  app.use('/auth', authRoutes);
  app.use('/messages', messageRoutes);
  app.use('/', postRoutes);
  app.use('/', uploadRoutes);
  app.use('/', proxyRoutes);
  app.use('/', videoRoutes);

  // Legacy images that were stored on disk before uploads moved to MongoDB.
  app.use('/uploads', express.static(join(__dirname, 'uploads'), { maxAge: '7d' }));

  app.use((req, res) => res.status(404).json({ message: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error('Unhandled error:', err);
    res.status(status).json({
      message: status >= 500 ? 'Internal server error' : err.message,
    });
  });

  return app;
};
