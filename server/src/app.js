// Builds the Express app. Kept separate from index.js (which calls listen)
// so tests can create an app with an in-memory database.
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { errorHandler, notFound } from './lib/http.js';
import { AVATAR_DIR, COVER_DIR, LISTING_DIR, STORY_DIR, sendStored } from './lib/uploads.js';
import { CATEGORIES, CURRENCIES, HOUSING_CATEGORIES, JOB_CATEGORIES, JOB_TYPES } from './lib/categories.js';
import { businessRoutes } from './routes/business.js';
import { HttpError } from './lib/http.js';
import { loadUser } from './middleware/auth.js';
import { pageMeta, withPreview } from './lib/previews.js';
import { authRoutes } from './routes/auth.js';
import { notificationRoutes } from './routes/notifications.js';
import { storyRoutes } from './routes/stories.js';
import { feedRoutes } from './routes/feed.js';
import { favouriteRoutes } from './routes/favourites.js';
import { alertRoutes } from './routes/alerts.js';
import { demandRoutes } from './routes/demand.js';
import { paymentRoutes } from './routes/payments.js';
import { installmentRoutes } from './routes/installments.js';
import { walletRoutes } from './routes/wallet.js';
import { supportRoutes } from './routes/support.js';
import { shopRoutes } from './routes/shops.js';
import { blockRoutes } from './routes/blocks.js';
import { pushRoutes } from './routes/push.js';
import { kycRoutes } from './routes/kyc.js';
import { listingRoutes } from './routes/listings.js';
import { conversationRoutes } from './routes/conversations.js';
import { adminRoutes } from './routes/admin.js';
import { ratingRoutes } from './routes/ratings.js';

export function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'same-origin' },
    contentSecurityPolicy: {
      // blob: is needed for the photo previews on the KYC form.
      directives: { 'img-src': ["'self'", 'data:', 'blob:'] },
    },
  }));
  // gzip text responses (JSON, JS, CSS, HTML): the app's JS shrinks ~3x.
  // Cloudflare compresses at its edge (session 79), so only a normal server does it here.
  if (!globalThis.UNC_ON_CLOUDFLARE) app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(loadUser(db));
  // A team member using a business account (session 88) can post, reply
  // and see the business panel, but not the owner's private things: the
  // password, identity check, card, profile, data export, account deletion.
  const OWNER_ONLY = [
    /^\/api\/auth\/(change-password|me\/delete|me\/delete\/cancel|me\/export|avatar|cover|terms|phone)(\/|$)/,
    /^\/api\/kyc(\/|$)/, /^\/api\/payments(\/|$)/, /^\/api\/admin(\/|$)/, /^\/api\/wallet(\/|$)/, /^\/api\/referrals(\/|$)/,
  ];
  app.use((req, _res, next) => {
    if (!req.actorId) return next();
    const p = req.path;
    const ownerOnly = OWNER_ONLY.some((re) => re.test(p)) || (p === '/api/auth/me' && req.method !== 'GET');
    if (ownerOnly) return next(new HttpError(403, 'Only the business owner can do this.'));
    next();
  });

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  // Link previews and page titles (session 20; session 103). An ad page
  // gets its own title, price and photo, but only while it is open, not
  // held for a check, and its poster isn't banned.
  const findPreview = db.prepare(`
    SELECT l.*, u.language AS buyer_language,
           (SELECT file FROM listing_images i WHERE i.listing_id = l.id ORDER BY i.id LIMIT 1) AS first_image
    FROM listings l JOIN users u ON u.id = l.buyer_id
    WHERE l.id = ? AND l.status = 'open' AND l.held_at IS NULL AND u.banned_at IS NULL
  `);
  const previewFor = (p) => {
    const id = String(p).match(/^\/requests\/(\d+)\/?$/)?.[1];
    return id ? findPreview.get(Number(id)) ?? null : null;
  };
  // On Cloudflare the pages are static files, so the worker asks here for
  // a page's title and tags and puts them in (cloudflare/worker.js, M162).
  app.get('/api/page-meta', (req, res) => {
    const p = typeof req.query.path === 'string' && req.query.path.startsWith('/') ? req.query.path.slice(0, 200) : '/';
    res.set('Cache-Control', 'no-cache');
    res.json(pageMeta(previewFor(p), p));
  });
  // Search engines (session 103). The test site stays out of Google.
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(config.testSite
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nDisallow: /api/\nDisallow: /admin\nDisallow: /messages\nAllow: /\nSitemap: ${config.appUrl}/sitemap.xml\n`);
  });
  const sitemapAds = db.prepare(`
    SELECT l.id, COALESCE(l.updated_at, l.created_at) AS changed FROM listings l JOIN users u ON u.id = l.buyer_id
    WHERE l.status = 'open' AND l.held_at IS NULL AND l.sample = 0 AND u.banned_at IS NULL
    ORDER BY l.created_at DESC LIMIT 5000
  `);
  app.get('/sitemap.xml', (_req, res) => {
    const urls = ['/', '/for-sale', '/housing', '/jobs', '/browse', '/shops'].map((p) => `<url><loc>${config.appUrl}${p}</loc></url>`);
    for (const a of sitemapAds.all()) urls.push(`<url><loc>${config.appUrl}/requests/${a.id}</loc><lastmod>${String(a.changed).slice(0, 10)}</lastmod></url>`);
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  });
  app.get('/api/meta', (_req, res) => res.json({ categories: CATEGORIES, currencies: CURRENCIES, sections: { housing: HOUSING_CATEGORIES, jobs: JOB_CATEGORIES, forsale: CATEGORIES }, jobTypes: JOB_TYPES,
    // The colour switcher (session 105): test site and development only.
    colourSwitcher: config.testSite || !config.isProd,
    // Company details for the footer and legal pages (session 107).
    business: config.business, testSite: config.testSite }));
  app.use('/api/auth', authRoutes(db));
  app.use('/api/kyc', kycRoutes(db));
  app.use('/api/listings', listingRoutes(db));
  app.use('/api', conversationRoutes(db));
  app.use('/api', ratingRoutes(db));
  app.use('/api/admin', adminRoutes(db));
  app.use('/api/notifications', notificationRoutes(db));
  app.use('/api/push', pushRoutes(db));
  app.use('/api', storyRoutes(db));
  app.use('/api/feed', feedRoutes(db));
  app.use('/api', favouriteRoutes(db));
  app.use('/api/alerts', alertRoutes(db));
  app.use('/api/demand', demandRoutes(db));
  app.use('/api/payments', paymentRoutes(db));
  app.use('/api', blockRoutes(db));
  app.use('/api', installmentRoutes(db));
  app.use('/api', walletRoutes(db));
  app.use('/api/support', supportRoutes(db));
  app.use('/api', shopRoutes(db));
  app.use('/api', businessRoutes(db));
  app.use('/api', (_req, _res, next) => next(notFound('Unknown API route')));

  // Listing photos are public. KYC files are NOT served statically - only
  // through the admin route that checks permissions.
  // Photo names are random and never reused, so browsers may cache them for a year.
  if (!globalThis.UNC_ON_CLOUDFLARE) {
    app.use('/uploads/listings', express.static(LISTING_DIR(), { fallthrough: false, immutable: true, maxAge: '365d' }));
    app.use('/uploads/avatars', express.static(AVATAR_DIR(), { fallthrough: false, immutable: true, maxAge: '365d' }));
    app.use('/uploads/stories', express.static(STORY_DIR(), { fallthrough: false, immutable: true, maxAge: '365d' }));
    app.use('/uploads/covers', express.static(COVER_DIR(), { fallthrough: false, immutable: true, maxAge: '365d' }));
  } else {
    // Cloudflare (session 79): the same public folders, read from the Durable Object.
    for (const [name, dir] of [['listings', LISTING_DIR], ['avatars', AVATAR_DIR], ['stories', STORY_DIR], ['covers', COVER_DIR]]) {
      app.get(`/uploads/${name}/:file`, (req, res) => {
        try { sendStored(res, path.join(dir(), path.basename(req.params.file)), { immutable: true }); } catch { throw notFound('File not found'); }
      });
    }
  }

  // In production the built React app is served by this same server.
  if (fs.existsSync(config.clientDist)) {
    // Files in /assets have a content hash in their name (index-Or0kLKB6.js),
    // so a changed file gets a new name: safe to cache "forever".
    app.use('/assets', express.static(path.join(config.clientDist, 'assets'), { immutable: true, maxAge: '365d' }));
    // Everything else (index.html) must be re-checked so new deploys show up.
    // index: false -> "/" also goes through the page handler below.
    app.use(express.static(config.clientDist, { index: false, setHeaders: (res) => res.set('Cache-Control', 'no-cache') }));
    // Every page is index.html with its title and link-preview tags.
    app.get(/^(?!\/api|\/uploads).*/, (req, res) => {
      const listing = previewFor(req.path);
      const html = fs.readFileSync(path.join(config.clientDist, 'index.html'), 'utf8');
      res.set('Cache-Control', 'no-cache');
      res.type('html').send(withPreview(html, listing ?? null, req.path));
    });
  }

  app.use(errorHandler);
  return app;
}
