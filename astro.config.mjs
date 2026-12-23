// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import unlinkedPhotos from './src/integrations/unlinked-photos';

// Pages are pre-rendered by default (output: 'static'). Routes that need the
// Workers runtime opt in with `export const prerender = false`.
export default defineConfig({
  site: 'https://seashorehousing.co.uk',
  output: 'static',
  // Matches the old site's indexed paths such as /contact/ (docs/search-and-indexing.md).
  trailingSlash: 'always',
  build: { format: 'directory' },
  // The public site has no sessions; without this the adapter adds a SESSION KV
  // binding that `wrangler deploy` would auto-provision.
  session: false,
  integrations: [unlinkedPhotos()],
  // Keep scripts in files: the Content-Security-Policy blocks inline ones.
  vite: { build: { assetsInlineLimit: (file) => (/\.m?js$/.test(file) ? false : undefined) } },
  adapter: cloudflare({
    // Optimise images at build time; avoids needing an Images binding.
    imageService: 'compile',
  }),
});
