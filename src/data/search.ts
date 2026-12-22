// Pages that search engines may index (docs/search-and-indexing.md §1).
// Single source for the sitemap; tests/search.test.ts checks it against the
// pages that set `noindex`. Remove a page here if its approved copy is withheld.
export const indexablePaths = [
  '/',
  '/find-housing/',
  '/refer-someone/',
  '/residents/',
  '/contact/',
  '/accommodation/',
  '/areas/',
  '/support/',
  '/about/',
  '/faqs/',
  '/help/',
  '/policies/',
  '/terms/',
  '/privacy/',
  '/accessibility/',
  '/cookies/',
] as const;

// Never listed: error page, holding page, photo credits, callback form and confirmation.
export const noindexPaths = ['/404/', '/holding/', '/photo-credits/', '/referral-sheet/', '/request-a-callback/'] as const;

/** Draft builds must never advertise their pages, even if a release flag is also set. */
export const isPreview = (env: Record<string, string | undefined>) => env.PUBLIC_PREVIEW !== '0' || env.PUBLIC_SHOW_DRAFTS === 'true';
