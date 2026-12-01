// @vitest-environment node
import { describe, it, expect } from 'vitest';

import { injectMeta, buildSitemap, escapeHtml } from './server.js';

const TEMPLATE = `<html><head>
  <title>FutureTech Blog | AI News & Insights</title>
  <meta name="description"
    content="Default" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Default" />
  <meta property="og:description" content="Default" />
</head><body></body></html>`;

describe('production server helpers', () => {
  it('injects post meta tags and escapes HTML', () => {
    const html = injectMeta(TEMPLATE, {
      title: 'AI <script>alert(1)</script>',
      description: 'About "quantum"',
      image: 'https://api.example/uploads/1',
      url: 'https://site.example/posts/post-detail/1',
    });
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('<meta property="og:image" content="https://api.example/uploads/1" />');
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).not.toContain('content="Default"');
  });

  it('builds a sitemap with static pages and posts', () => {
    const xml = buildSitemap([{ _id: 'abc', updatedAt: '2026-01-01T00:00:00.000Z' }]);
    expect(xml).toContain('/posts/post-detail/abc</loc><lastmod>2026-01-01T00:00:00.000Z</lastmod>');
    expect(xml).toContain('/contact-us</loc>');
  });

  it('escapes all special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});
