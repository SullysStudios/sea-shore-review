import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { indexablePaths, noindexPaths, isPreview } from '../src/data/search';
import { breadcrumbs, homeSchema, jsonLd } from '../src/lib/search';
import { company, site } from '../src/data/site';

const pagesDir = new URL('../src/pages/', import.meta.url);
const read = (f: string) => readFileSync(new URL(f, pagesDir), 'utf8');

describe('search settings', () => {
  it('lists each indexable path once, with a trailing slash', () => {
    expect(new Set(indexablePaths).size).toBe(indexablePaths.length);
    for (const p of indexablePaths) expect(p).toMatch(/^\/([a-z-]+\/)?$/);
  });

  it('never lists a noindex page in the sitemap', () => {
    for (const p of noindexPaths) expect(indexablePaths).not.toContain(p);
  });

  it('agrees with the pages that set noindex', () => {
    const flagged = readdirSync(pagesDir)
      .filter((f) => f.endsWith('.astro') && /<Base[^>]*\bnoindex\b/.test(read(f)))
      .map((f) => `/${f.replace(/\.astro$/, '').replace(/^index$/, '')}/`.replace('//', '/'));
    expect(flagged.sort()).toEqual([...noindexPaths].sort());
  });

  // A path can be a single file (contact.astro), a folder (accommodation/index.astro)
  // or a slug in [slug].astro. Home pages under /accommodation/ come from content, not this list.
  it('has a page file for every indexable path', () => {
    const slugPage = read('[slug].astro');
    for (const p of indexablePaths) {
      const name = p === '/' ? 'index' : p.slice(1, -1);
      const files = readdirSync(pagesDir, { recursive: true }).map((f) => String(f).replace(/\\/g, '/'));
      const exists = files.includes(`${name}.astro`) || files.includes(`${name}/index.astro`) || slugPage.includes(`slug: '${name}'`);
      expect(exists, p).toBe(true);
    }
  });
});


describe('search metadata', () => {
  const origin = new URL('https://example.org/');

  it('requires an explicit release without drafts to enable indexing', () => {
    expect(isPreview({})).toBe(true);
    expect(isPreview({ PUBLIC_PREVIEW: '0', PUBLIC_SHOW_DRAFTS: 'true' })).toBe(true);
    expect(isPreview({ PUBLIC_PREVIEW: '0' })).toBe(false);
  });

  it('links the website to the registered organisation using the office line', () => {
    const [organisation, website] = homeSchema(origin)['@graph'];
    expect(website.publisher?.['@id']).toEqual(organisation['@id']);
    expect(organisation.identifier).toBe(company.number);
    expect(organisation.telephone).toBe(site.phone.href.replace('tel:0', '+44'));
    expect(organisation).not.toHaveProperty('address');
  });

  it('follows the visible breadcrumb path', () => {
    const { itemListElement } = breadcrumbs(origin, 'Guide', { label: 'Areas', href: '/areas/' });
    expect(itemListElement).toEqual([
      { '@type': 'ListItem', name: 'Home', position: 1, item: origin.href },
      { '@type': 'ListItem', name: 'Areas', position: 2, item: 'https://example.org/areas/' },
      { '@type': 'ListItem', name: 'Guide', position: 3 },
    ]);
  });

  it('preserves content as JSON without a literal closing script tag', () => {
    const value = { title: '</script><p>Hello</p>' };
    expect(jsonLd(value)).not.toContain('<');
    expect(JSON.parse(jsonLd(value))).toEqual(value);
  });
});
