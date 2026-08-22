/**
 * Sitemap generated per request rather than at build time, so posts
 * published from /admin are discoverable immediately.
 */
import type { APIRoute } from 'astro';
import { getPosts } from '../lib/api';

const STATIC_ROUTES: [path: string, changefreq: string, priority: string][] = [
  ['/', 'weekly', '1.0'],
  ['/about', 'monthly', '0.9'],
  ['/services', 'monthly', '0.9'],
  ['/writeups', 'weekly', '0.8'],
  ['/learn', 'weekly', '0.8'],
  ['/files', 'monthly', '0.6'],
  ['/contact', 'yearly', '0.7'],
];

export const GET: APIRoute = async ({ site, url }) => {
  const origin = (site?.origin ?? url.origin).replace(/\/$/, '');
  const posts = await getPosts();
  const today = new Date().toISOString().slice(0, 10);

  const entries = [
    ...STATIC_ROUTES.map(([path, changefreq, priority]) => ({
      loc: origin + path,
      lastmod: today,
      changefreq,
      priority,
    })),
    ...posts.map((post) => ({
      loc: `${origin}/${post.category}/${post.slug}`,
      lastmod: (post.updatedAt || post.date || today).slice(0, 10),
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
