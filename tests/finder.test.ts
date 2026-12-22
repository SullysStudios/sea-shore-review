import { describe, it, expect } from 'vitest';
import { districts } from '../src/data/districts';
import { findDistrict } from '../src/lib/district';

describe('postcode district matching', () => {
  it('accepts every listed district with or without a formatted suffix', () => {
    for (const [district, centre] of Object.entries(districts)) {
      for (const input of [district, ` ${district.toLowerCase()} `, `${district} 1AA`, `${district}1aa`]) {
        expect(findDistrict(input)).toEqual({ district, centre });
      }
    }
  });

  it('rejects unknown districts, malformed suffixes and partial inputs', () => {
    for (const input of ['', 'B', 'B00', 'B1???', 'B1AAA', 'B1 123', 'B1 1A', 'B1 1AA!', 'B 1', 'constructor']) {
      expect(findDistrict(input)).toBeUndefined();
    }
  });
});
