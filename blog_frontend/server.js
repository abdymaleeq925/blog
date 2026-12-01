import express from 'express';
import compression from 'compression';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Production server for the built SPA:
 * - serves /build with long caching for hashed assets;
 * - generates /sitemap.xml from the API;
 * - injects post title / description / image into index.html for /posts/post-detail/:id,
 *   so link previews (Telegram, WhatsApp, social networks) and crawlers see real data.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILD_DIR = path.join(__dirname, 'build');

const API_URL = (process.env.API_URL || process.env.VITE_BLOG_API_URL || 'https://blog-backend-m5ss.onrender.com').replace(/\/+$/, '');
const SITE_URL = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://blog-4wsh.onrender.com').replace(/\/+$/, '');
const SITE_NAME = 'FutureTech Blog';
const STATIC_PAGES = ['/', '/posts', '/videos', '/resources', '/contact-us'];

export const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const fetchJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${url} responded with ${response.status}`);
  return response.json();
};

/** Replaces the default <title>/description/OG tags in index.html with post data. */
export const injectMeta = (html, { title, description, image, url }) => {
  const fullTitle = escapeHtml(`${title} | ${SITE_NAME}`);
  const desc = escapeHtml(description);
  const tags = [
    `<title>${fullTitle}</title>`,
    `<meta name="description" content="${desc}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${fullTitle}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : '',
    image ? `<meta name="twitter:image" content="${escapeHtml(image)}" />` : '',
  ].join('\n  ');

  return html
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace(/<meta\s+property="og:(type|title|description)"[\s\S]*?\/>/g, '')
    .replace('</head>', `  ${tags}\n</head>`);
};

export const buildSitemap = (posts = []) => {
  const urls = [
    ...STATIC_PAGES.map((page) => ({ loc: `${SITE_URL}${page}` })),
    ...posts.map((post) => ({
      loc: `${SITE_URL}/posts/post-detail/${post._id}`,
      lastmod: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
    })),
  ];
  const body = urls
    .map(({ loc, lastmod }) => `  <url><loc>${escapeHtml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
};

const readIndexHtml = () => fs.readFileSync(path.join(BUILD_DIR, 'index.html'), 'utf8');

export const createServer = () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(compression());

  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    });
    next();
  });

  // Hashed files never change → cache for a year. index.html is never cached.
  app.use(
    '/assets',
    express.static(path.join(BUILD_DIR, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false })
  );
  app.use(express.static(BUILD_DIR, { index: false, maxAge: '1h' }));

  app.get('/sitemap.xml', async (req, res) => {
    let posts = [];
    try {
      ({ posts = [] } = await fetchJson(`${API_URL}/posts`));
    } catch (error) {
      console.error('[sitemap] could not load posts:', error.message);
    }
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(buildSitemap(posts));
  });

  app.get('/posts/post-detail/:id', async (req, res) => {
    const html = readIndexHtml();
    res.set('Cache-Control', 'no-cache');
    try {
      const post = await fetchJson(`${API_URL}/post/${encodeURIComponent(req.params.id)}`);
      return res.send(
        injectMeta(html, {
          title: post.title,
          description: post.description || `Read about ${post.category} on ${SITE_NAME}`,
          image: post.imageUrl ? `${API_URL}${post.imageUrl}` : undefined,
          url: `${SITE_URL}/posts/post-detail/${req.params.id}`,
        })
      );
    } catch {
      return res.send(html);
    }
  });

  // SPA fallback
  app.get('*', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(BUILD_DIR, 'index.html'));
  });

  return app;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const PORT = process.env.PORT || 3000;
  createServer().listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
