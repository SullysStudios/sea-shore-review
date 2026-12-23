import type { AstroIntegration } from 'astro';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const files = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');

/**
 * Astro copies every photo in the properties collection into the build, even
 * for homes that are not published. Delete the copies that no page links to.
 */
export function removeUnlinkedPhotos(client: string, properties: string): string[] {
  const assets = join(client, '_astro');
  if (!existsSync(assets)) return [];
  const photos = new Set(files(properties).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).map(digest));
  const output = files(client).filter((f) => /\.(html|css|m?js|xml)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
  const unlinked = readdirSync(assets).filter((name) =>
    /\.(jpe?g|png|webp|avif)$/i.test(name) && !output.includes(name) && photos.has(digest(join(assets, name))));
  for (const name of unlinked) rmSync(join(assets, name));
  return unlinked;
}

export default function unlinkedPhotos(): AstroIntegration {
  let properties = '';
  return {
    name: 'unlinked-photos',
    hooks: {
      'astro:config:done': ({ config }) => {
        properties = fileURLToPath(new URL('content/properties/', config.srcDir));
      },
      'astro:build:done': ({ dir, logger }) => {
        const removed = removeUnlinkedPhotos(fileURLToPath(dir), properties);
        logger.info(`Removed ${removed.length} property photos that no page links to.`);
      },
    },
  };
}
