import { describe, expect, it } from 'vitest';
import { areas } from '../src/data/areas';
import { districts } from '../src/data/districts';
import * as helplines from '../src/data/helplines';
import { areaGuides, areaSlug } from '../src/data/nearby';

describe('area guides', () => {
  it('has one guide for every area we have homes in', () => {
    expect(areaGuides.map((g) => g.name).sort()).toEqual(areas.map(([name]) => name).sort());
    for (const g of areaGuides) expect(g.slug).toBe(areaSlug(g.name));
  });

  it('keeps every distance plausible for a nearby place', () => {
    for (const g of areaGuides) {
      for (const place of [...g.rail, g.jobcentre, g.gp, g.pharmacy, g.library, g.park]) {
        expect(place.miles, `${g.name}: ${place.name}`).toBeGreaterThan(0);
        expect(place.miles, `${g.name}: ${place.name}`).toBeLessThan(5);
      }
      expect(g.rail.length).toBe(2);
      expect(g.busStops).toBeGreaterThan(0);
    }
  });

  it('can place every area’s own postcode districts for the finder', () => {
    for (const [east, north] of Object.values(districts)) {
      expect(east).toBeGreaterThan(350000);
      expect(north).toBeGreaterThan(230000);
    }
    expect(districts.B1).toBeDefined();
    expect(Object.keys(districts).every((d) => /^B\d{1,2}$/.test(d))).toBe(true);
  });
});

describe('help numbers', () => {
  const lines = [helplines.homeless, helplines.abuse, helplines.adultSafeguarding, helplines.wellbeing, helplines.money].flat();

  it('gives each number a source and a dialable link', () => {
    for (const l of lines) {
      expect(l.source, l.name).toMatch(/^https:\/\//);
      expect(helplines.tel(l.number), l.name).toMatch(/^tel:\d+$/);
    }
  });
});
