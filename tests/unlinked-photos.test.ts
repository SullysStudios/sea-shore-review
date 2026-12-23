import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { removeUnlinkedPhotos } from '../src/integrations/unlinked-photos';

let root: string;
beforeEach(() => { root = mkdtempSync(path.join(tmpdir(), 'photos-')); });
afterEach(() => { rmSync(root, { recursive: true }); });

it('removes only property photos that no page links to', () => {
  const client = path.join(root, 'client');
  const properties = path.join(root, 'properties');
  mkdirSync(path.join(client, '_astro'), { recursive: true });
  mkdirSync(path.join(properties, 'example'), { recursive: true });
  for (const name of ['shown', 'hidden']) {
    writeFileSync(path.join(properties, 'example', name + '.jpg'), name);
    writeFileSync(path.join(client, '_astro', name + '.a1b2.jpg'), name);
  }
  writeFileSync(path.join(client, '_astro', 'other.c3d4.jpg'), 'not a property photo');
  writeFileSync(path.join(client, 'index.html'), '<img src="/_astro/shown.a1b2.jpg">');

  expect(removeUnlinkedPhotos(client, properties)).toEqual(['hidden.a1b2.jpg']);
  expect(readdirSync(path.join(client, '_astro')).sort()).toEqual(['other.c3d4.jpg', 'shown.a1b2.jpg']);
});
