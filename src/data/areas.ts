// OS Open Names populated places, British National Grid (metres). Hodge Hill is
// listed as Hodgehill in the gazetteer. See docs/forma for sources and licence.
export const areas = [
  ['Acocks Green', 411845, 283099],
  ['Billesley', 409434, 280567],
  ['Hall Green', 411274, 281339],
  ['Harborne', 402665, 284309],
  ['Hodge Hill', 413166, 288839],
  ['Northfield', 401898, 279371],
  ['Tyseley', 411370, 284070],
  ['Ward End', 411607, 288346],
] as const;
export const areaNames = new Intl.ListFormat('en-GB').format(areas.map(([name]) => name));

// Victoria Square, Birmingham, in the same grid.
const east = 406685;
const north = 286858;
const project = (x: number, y: number) => ({ x: (x - 398000) / 60, y: (302000 - y) / 60 });
export const centre = project(east, north);
export const locations = areas.map(([name, x, y]) => ({
  name, east: x, north: y, ...project(x, y),
  miles: Math.hypot(x - east, y - north) / 1609.344,
})).sort((a, b) => a.miles - b.miles);
