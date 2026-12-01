import { Router } from 'express';
import fs from 'fs/promises';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

import { safeFetch } from '../utils/safeFetch.js';
import { heavyLimiter } from '../utils/rateLimiters.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.join(__dirname, '..', 'pdf_cache');
const MAX_PDF_SIZE = 20 * 1024 * 1024; // 20 MB per file
const MAX_CACHE_SIZE = 300 * 1024 * 1024; // 300 MB for the whole cache

fs.mkdir(CACHE_DIR, { recursive: true }).catch(() => {});

const getCachePath = (url) => {
  const hash = crypto.createHash('sha256').update(url).digest('hex');
  return path.join(CACHE_DIR, `${hash}.pdf`);
};

/** Deletes the oldest cached PDFs once the cache grows past MAX_CACHE_SIZE. */
const trimCache = async () => {
  const names = await fs.readdir(CACHE_DIR);
  const files = await Promise.all(
    names.map(async (name) => {
      const filePath = path.join(CACHE_DIR, name);
      const stat = await fs.stat(filePath);
      return { filePath, size: stat.size, mtime: stat.mtimeMs };
    })
  );
  let total = files.reduce((sum, file) => sum + file.size, 0);
  files.sort((a, b) => a.mtime - b.mtime);
  for (const file of files) {
    if (total <= MAX_CACHE_SIZE) break;
    // eslint-disable-next-line no-await-in-loop
    await fs.unlink(file.filePath).catch(() => {});
    total -= file.size;
  }
};

const isPdf = (buffer) => buffer.subarray(0, 5).toString('ascii') === '%PDF-';

const router = Router();

router.get('/proxy/pdf', heavyLimiter, async (req, res) => {
  const pdfUrl = req.query.url;
  if (typeof pdfUrl !== 'string' || !pdfUrl) {
    return res.status(400).json({ message: 'Missing ?url parameter' });
  }

  const cachePath = getCachePath(pdfUrl);

  try {
    await fs.access(cachePath);
    res.set({ 'Content-Type': 'application/pdf', 'Cache-Control': 'public, max-age=86400', 'X-Cache': 'HIT' });
    return res.sendFile(cachePath);
  } catch {
    // cache miss — fetch below
  }

  try {
    const { body } = await safeFetch(pdfUrl, {
      maxBytes: MAX_PDF_SIZE,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FutureTechBlog/1.0)',
        Accept: 'application/pdf,*/*;q=0.9',
      },
    });

    if (!isPdf(body)) {
      return res.status(415).json({ message: 'Source is not a PDF file' });
    }

    await fs.writeFile(cachePath, body);
    trimCache().catch((error) => console.error('[PDF cache] trim failed:', error.message));

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': body.length,
      'Cache-Control': 'public, max-age=3600',
      'X-Cache': 'MISS',
    });
    return res.send(body);
  } catch (error) {
    const status = error.status || 502;
    if (status >= 500) console.error(`[PDF proxy] ${error.message}`);
    return res.status(status).json({ message: status >= 500 ? 'Failed to fetch PDF' : error.message });
  }
});

export default router;
