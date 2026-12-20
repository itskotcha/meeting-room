import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { errorHandler, notFound } from './errors.js';
import { requireAuth } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import roomRoutes from './routes/rooms.js';
import bookingRoutes from './routes/bookings.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.resolve(here, '../../client/dist');

export function createApp({ db, secret, now } = {}) {
  if (!db) throw new Error('createApp ต้องการ db');
  if (!secret) throw new Error('createApp ต้องการ JWT secret');

  const app = express();
  const auth = requireAuth(db, secret);

  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes({ db, secret, auth }));
  app.use('/api/rooms', roomRoutes({ db, auth }));
  app.use('/api/bookings', bookingRoutes({ db, auth, now }));
  app.use('/api', (req, res, next) => next(notFound('ไม่พบ API นี้')));

  // โหมด production: ให้ Express เสิร์ฟหน้าเว็บที่ build แล้วจาก client/dist
  if (fs.existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST));
    app.get('*', (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
