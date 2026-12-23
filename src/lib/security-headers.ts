// Sent with every response. Cloudflare applies public/_headers to static files
// only, so src/middleware.ts adds the same set to pages rendered by the Worker.
// tests/security-headers.test.ts keeps the two in step.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  // Components use style attributes and small inline style blocks.
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const securityHeaders: Record<string, string> = {
  'Content-Security-Policy': csp,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  // Other sites never learn that a visitor came from here.
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  // One day, this host only. Subdomains belong to other services. Raise it once
  // the live site has settled (docs/domain-cutover.md).
  'Strict-Transport-Security': 'max-age=86400',
};
