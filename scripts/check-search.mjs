// Check rendered HTML locally. No web server, external requests or Search Console access.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { noindexPaths } from '../src/data/search.ts';

const [, , mode, root = 'dist/client'] = process.argv;
assert(['preview', 'release'].includes(mode), 'Usage: node scripts/check-search.mjs preview|release [build directory]');
const release = mode === 'release';
const origin = 'https://seashorehousing.co.uk';
const read = name => readFileSync(join(root, name), 'utf8');
const robots = read('robots.txt');
assert(release ? robots.includes(`Sitemap: ${origin}/sitemap.xml`) && !robots.includes('Disallow: /') : robots.includes('Disallow: /'));
assert.match(read('_headers'), /\/documents\/\*\s+X-Robots-Tag: noindex/i);
const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const canonicals = [];
const titles = new Set();
const descriptions = new Set();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route('**/*', r => r.abort());
  const files = readdirSync(root, { recursive: true }).filter(f => f.endsWith('.html'));
  for (const file of files) {
    const path = '/' + file.replaceAll('\\', '/').replace(/index\.html$/, '').replace(/^404\.html$/, '404/');
    await page.setContent(read(file), { waitUntil: 'domcontentloaded' });
    const head = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelectorAll('h1').length,
      description: document.querySelector('meta[name=description]')?.content,
      canonical: Array.from(document.querySelectorAll('link[rel=canonical]'), el => el.href),
      robots: document.querySelector('meta[name=robots]')?.content,
      url: document.querySelector('meta[property="og:url"]')?.content,
      image: document.querySelector('meta[property="og:image"]')?.content,
      schema: Array.from(document.querySelectorAll('script[type="application/ld+json"]'), el => JSON.parse(el.textContent)),
      draft: !!document.querySelector('.prop-draft-note'),
    }));
    if (!release || noindexPaths.includes(path)) {
      assert.equal(head.robots, 'noindex', path);
      assert.deepEqual(head.canonical, [], path);
      assert.equal(head.url, undefined, path);
      assert.equal(head.schema.length, 0, path);
      continue;
    }
    assert(!head.draft, path);
    assert.equal(head.h1, 1, path);
    assert.equal(head.robots, undefined, path);
    assert.deepEqual(head.canonical, [origin + path], path);
    assert.equal(head.url, origin + path, path);
    assert.equal(new URL(head.image).origin, origin, path);
    assert(existsSync(join(root, new URL(head.image).pathname)), path);
    assert(head.title && !titles.has(head.title), path);
    assert(head.description && !descriptions.has(head.description), path);
    titles.add(head.title);
    descriptions.add(head.description);
    canonicals.push(head.url);
    assert.equal(head.schema.length, 1, path);
    const schema = head.schema[0];
    if (path === '/') {
      assert.deepEqual(schema['@graph'].map(item => item['@type']).sort(), ['Organization', 'WebSite']);
    } else {
      assert.equal(schema['@type'], 'BreadcrumbList', path);
      assert(schema.itemListElement.length >= 2, path);
    }
  }
  assert(files.length && (!release || canonicals.includes(origin + '/')));
  assert.deepEqual(sitemap.sort(), canonicals.sort());
  console.log(`${mode} passed for ${files.length} HTML files and ${sitemap.length} sitemap URLs`);
} finally {
  await browser.close();
}
