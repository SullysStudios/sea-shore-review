import type { APIRoute } from 'astro';
import { indexablePaths, isPreview } from '../data/search';
import { getProperties } from '../lib/properties';
import { areaGuides } from '../data/nearby';

export const prerender = true;

// Fixed pages from src/data/search.ts, one guide per area (/areas/<slug>/) and
// one page per published home (/accommodation/<folder>/). Drafts are never listed, even in a draft preview.
// Preview builds publish an empty sitemap so staging never advertises pages.
export const GET: APIRoute = async ({ site }) => {
  const homes = (await getProperties()).filter((p) => p.data.published).map((p) => `/accommodation/${p.id}/`);
  const areas = areaGuides.map((g) => `/areas/${g.slug}/`);
  const paths = isPreview(import.meta.env) ? [] : [...indexablePaths, ...areas, ...homes];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
