// Only recognise the format. Even for a full input we use just the district.
import { districts } from '../data/districts';

export function findDistrict(input: string) {
  const match = /^(B\d{1,2})(?:\s?\d[ABD-HJLNP-UW-Z]{2})?$/.exec(input.trim().toUpperCase());
  if (!match || !Object.hasOwn(districts, match[1])) return;
  const district = match[1];
  return { district, centre: districts[district] };
}
