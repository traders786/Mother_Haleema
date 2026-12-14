import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import enquiriesRoutes from './routes/enquiries.routes.js';
import adminRoutes from './routes/admin.routes.js';
import adminAcademicsRoutes from './routes/admin.academics.routes.js';

const app = express();

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// General API rate limit
app.use(
  '/api/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Serve uploaded files safely
app.use('/uploads', express.static(env.UPLOAD_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'MHPS API', timestamp: new Date().toISOString() });
});

// SEO: robots.txt and sitemap.xml
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${env.CLIENT_ORIGIN}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (_req, res) => {
  const staticPaths = [
    '/',
    '/about',
    '/admissions',
    '/academics',
    '/student-corner',
    '/calendar',
    '/mandatory-disclosure',
    '/gallery',
    '/contact',
  ];
  const urls = staticPaths
    .map((p) => `<url><loc>${env.CLIENT_ORIGIN}${p}</loc><changefreq>weekly</changefreq></url>`)
    .join('\n  ');
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls}\n</urlset>`
  );
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/enquiries', enquiriesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/academics', adminAcademicsRoutes);

// Serve production frontend if built
const clientDist = path.resolve(process.cwd(), '../client/dist');
if (env.NODE_ENV === 'production' && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: err.message || 'An unexpected error occurred' });
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

app.listen(env.PORT, () => {
  console.log(`MHPS Server listening on http://localhost:${env.PORT}`);
});
