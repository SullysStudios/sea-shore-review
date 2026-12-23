import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { securityHeaders } from '../src/lib/security-headers';

const file = readFileSync('public/_headers', 'utf8');

it('sends static files the same security headers as Worker pages', () => {
  const block = file.match(/^\/\*\n((?: {2}.+\n)+)/m)![1];
  const rules = block.trimEnd().split('\n').map((line) => line.trim().split(/: (.*)/).slice(0, 2));
  expect(Object.fromEntries(rules)).toEqual(securityHeaders);
});

it('allows no inline scripts and leaves subdomains out of HSTS', () => {
  expect(securityHeaders['Content-Security-Policy']).toContain("script-src 'self';");
  expect(securityHeaders['Strict-Transport-Security']).not.toMatch(/includeSubDomains|preload/i);
});
