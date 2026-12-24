import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = (p) => JSON.parse(fs.readFileSync(p));
const dem = fs
  .readFileSync(new URL('../../data/dem5a.txt', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((r) => r.split(',').map(Number));
assert(dem.length === 256 && dem.every((r) => r.length === 256));
// Undo the PLATEAU extraction's east/south rotation and translation, then sample pixel centres.
const rad = Math.PI / 180,
  lat = 35.555645 * rad,
  lon = 139.653974,
  pixels = 256 * 2 ** 15;
const u0 = ((lon + 180) / 360) * pixels - 29095 * 256 - 0.5;
const v0 = ((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * pixels - 12917 * 256 - 0.5;
const e = 0.00669437999,
  q = 1 - e * Math.sin(lat) ** 2;
const step = (2 * Math.PI * 6378137 * Math.cos(lat)) / pixels / Math.sqrt(q);
const denom = 0.927 ** 2 + 0.375 ** 2;
export function elevation(x, z) {
  const u = u0 + ((0.927 * x - 0.375 * z) / denom - 26) / step;
  const v = v0 + ((((0.375 * x + 0.927 * z) / denom + 27) / step) * q) / (1 - e);
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  const row = (r) => dem[r][i] * (1 - a) + dem[r][i + 1] * a;
  const h = row(j) * (1 - b) + row(j + 1) * b;
  assert(Number.isFinite(h));
  return h;
}
export const survey = read('data/survey.json');
const db = read(new URL('../../data/plateau.json', import.meta.url));
export const bottoms = {};
for (const [id, s] of Object.entries(survey)) {
  assert.equal(db[id].id, s.gml);
  bottoms[id] = db[id].y;
}
export const datum = 25.1;
export const median = (arr) => arr.sort((a, b) => a - b)[Math.floor(arr.length / 2)];
// Fit a local vertical translation on the upper terrace. Raw local Y is not orthometric height.
export const shift = median(
  Object.entries(survey)
    .filter(([, s]) => s.bounds[3] < -26)
    .map(([id, s]) => {
      const [a, b, c, d] = s.bounds;
      return bottoms[id] - elevation((a + b) / 2, (c + d) / 2);
    }),
);
const clamp = (t) => Math.max(0, Math.min(1, t));
const blend = (a, b, t) => a + (b - a) * t;
function smooth(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
const pads = [];
export const buildings = read('models/standard/buildings.json');
// Local x,z centre, shell width/depth, direction of the long X edge in the XZ plane.
// Dimensions from the principal PLATEAU edges, excluding projecting vestibules.
export const shells = {
  '07': [225.9, 66.2, 34.7, 18.3, 1.96],
  11: [-138.68, -4.4, 23.1, 37.6, -0.23],
  12: [-81.65, 1.6, 80.8, 23.6, -0.15],
  15: [64.03, 1.33, 42.8, 23.05, 0.73],
  '16A': [111.61, -1.47, 33.7, 17.8, 0.25],
  '16B': [157.75, -4.45, 17.6, 9.4, 0.92],
  '16D': [157.75, 19.67, 17.9, 25.9, -0.33],
  22: [-120.1, -36.1, 52, 16.1, -0.44],
  23: [-48.9, -35.9, 60.3, 15.8, 0.45],
  24: [13.5, -36.1, 50.1, 16.7, 0.45],
  25: [76.2, -35.8, 60.3, 16.3, 0.45],
  26: [138.3, -36.8, 50.6, 18, 0.46],
  27: [187.04, -44.86, 14.1, 34.4, -0.11],
  31: [-125.76, -68.1, 20.1, 18.5, 0.12],
  32: [-97.09, -71.42, 23.6, 32.5, 0.55],
  34: [13.73, -71.39, 84.5, 30.4, -0.08],
  35: [84.25, -72.22, 44.8, 26.7, 0.34],
  36: [135.3, -66.45, 39.1, 15.9, 0.1],
};
for (const m of buildings) {
  const key = Object.keys(survey).find((k) => survey[k].gml === m.sourceId);
  const [x0, x1, z0, z1] = survey[key].bounds;
  const [x, z, width, depth, angle] = shells[m.id] ?? [m.x, m.z, x1 - x0, z1 - z0, 0];
  Object.assign(m, { x, z, width, depth, angleXZ: angle });
  const halfW = width / 2,
    halfD = depth / 2;
  const sample = [];
  for (let x = -1; x <= 1; x += 0.5)
    for (let z = -1; z <= 1; z += 0.5) sample.push(elevation(m.x + x * halfW, m.z + z * halfD));
  const lowest = bottoms[key] - shift;
  // Low footprint percentile limits the effect of outliers along cliffs.
  const low = sample.sort((a, b) => a - b)[4];
  let floor = blend(lowest, low, 0.4);
  if (z1 < -26) floor = blend(lowest, median(sample), 0.8);
  if (m.id === '11') {
    floor = 25 + 0.09 - m.height / 2;
    m.levels = ['B2', 'B1', '1F', '2F'].map((name, i) => ({
      name,
      y: +(floor - datum + (i * m.height) / 4).toFixed(3),
    }));
    const recess = 2.2;
    const offset = width / 2 - recess;
    const a = angle * Math.PI / 180;
    m.entrance = { level: '1F', recess, y: m.levels[2].y, facing: '+X',
      x: x + offset * Math.cos(a) - (-17-z)*Math.sin(a),
      z: z + offset * Math.sin(a) + (-17-z)*Math.cos(a) };
  }
  if (m.id === '14') floor = datum - 3.16;
  if (m.id === '12') floor = datum - 0.35;
  m.y = +(floor - datum).toFixed(3);
  m.plateauBase = +lowest.toFixed(2);
  m.demLow = +low.toFixed(2);
  if (!['14', '11'].includes(m.id))
    pads.push([m.x - halfW, m.x + halfW, m.z - halfD, m.z + halfD, m.y, 3]);
}
buildings.push({
  id: 'YIL',
  label: 'Yagami Innovation Laboratory',
  x: 141,
  z: -55.5,
  y: 0.13,
  width: 49,
  depth: 5,
  height: 8.6,
  angleXZ: 0,
  sourceId: 'illustrative',
});
pads.push([116.5, 165.5, -58, -53, 0.13, 1]);
export const base = Object.fromEntries(buildings.map((m) => [m.id, m.y]));
const pitch = median([200, 220, 240].map((x) => elevation(x, -60))) - datum;
const court = median([205, 221, 237].map((x) => elevation(x, 19))) - datum;
export const sportY = (z) => (z < -18 ? pitch : court);
pads.push(
  [197, 253, -76, -4, pitch, 3],
  [197, 245, 2, 36, court, 3],
  [205, 244, 47, 77, base['07'], 4],
  [-150, -127, 13, 23, base['11'], 3],
  [-135, -119, -24, -10, 25 - datum, 3],
  [-122, -41, 13, 21, base['12'], 3],
  [155, 168, -69, -58, base[36], 2],
  [-41, 41, -16, 8, 0, 3],
  [-40, 41, 15, 23, base['14'], 4],
  [-12, 4, 8, 18, base['14'], 1],
);
// Approximate centrelines in model metres, third coordinate is estimated elevation.
export const routes = [
  [
    '矢上坂',
    7,
    [
      [-178, 22, 7.6],
      [-158, 32, 8.1],
      [-143, 35, 8.5],
      [-110, 42, 10],
      [-91, 44, 11.5],
      [-76, 44, 13],
      [-57, 40, 15.5],
      [-34, 32, 18.4],
      [-15, 25, 21],
      [-4, 23, 21.94],
      [13, 24, 21.94],
    ],
  ],
  [
    '創想館前〜東側',
    6,
    [
      [13, 24, 21.94],
      [42, 24, 21.9],
      [62, 26, 21],
      [82, 34, 20.5],
      [117, 38, 20],
      [144, 41, 20],
      [162, 42, 20.2],
      [172, 41, 20.4],
      [199, 46, 20.8],
      [196, 66, 17.5],
      [190, 90, 14],
    ],
  ],
  [
    '並木道',
    7,
    [
      [13, 24, 21.94],
      [13, 36, 18.8],
      [13, 60, 12.7],
      [10, 81, 8.4],
      [10, 98, 6.8],
      [9, 122, 6.6],
    ],
  ],
  [
    '麓の道',
    5,
    [
      [-143, 35, 8.5],
      [-106, 51, 7.8],
      [-68, 70, 7.4],
      [-37, 87, 7],
      [10, 98, 6.8],
      [60, 112, 6.7],
      [96, 120, 6.5],
    ],
  ],
  [
    '北側構内道',
    5,
    [
      [-146, -50, 25.1],
      [-25, -50, 25.1],
      [106, -50, 25],
      [171, -50, 25.3],
      [172, -17, 24.8],
      [172, 18, 22.5],
      [172, 41, 20.4],
    ],
  ],
  [
    '16棟北',
    5,
    [
      [43, -17, 25],
      [144, -17, 24.4],
      [172, -17, 24.8],
    ],
  ],
  [
    '16棟間',
    4,
    [
      [144, -17, 24.4],
      [144, 4, 21],
      [144, 41, 20],
    ],
  ],
  [
    '12棟北',
    5,
    [
      [-123.09, -17, 25],
      [-42, -17, 25],
    ],
  ],
];
const roads = routes.flatMap(([name, width, route]) =>
  route.slice(1).map(([X, Z, H], i) => {
    const [x, z, h] = route[i],
      dx = X - x,
      dz = Z - z;
    return { x, z, h, dx, dz, dh: H - h, len: dx * dx + dz * dz, r: width / 2 };
  }),
);
function nearestRoad(x, z) {
  let best = Infinity,
    y = 0;
  for (const s of roads) {
    const t = clamp(((x - s.x) * s.dx + (z - s.z) * s.dz) / s.len);
    const d = Math.sqrt((x - s.x - t * s.dx) ** 2 + (z - s.z - t * s.dz) ** 2) - s.r;
    if (d < best) {
      best = d;
      y = s.h + t * s.dh - datum;
    }
  }
  return [best, y];
}
export function ground(x, z) {
  let y = elevation(x, z) - datum;
  for (const [l, r, b, t, h, w] of pads) {
    const d = Math.max(l - x, x - r, b - z, z - t, 0);
    if (d < w) y = blend(y, h, smooth(1 - d / w));
  }
  // Keep the hillside against the rear of 11 rather than excavating a deep trench.
  const w11 = smooth(1 - Math.max(-151 - x, x + 126, -24 - z, z - 19, 0) / 3);
  if (w11 > 0) y = blend(y, Math.max(base['11'], blend(y, base['11'], smooth((z - 1) / 15))), w11);
  const upper = smooth(1 - Math.max(-134 - x, x + 119, -23.5 - z, z + 10.5, 0) / 3);
  y = blend(y, 25 - datum, upper);
  const [d, h] = nearestRoad(x, z);
  if (d < 3.5) y = blend(y, h, smooth((3.5 - d) / 3));
  return y;
}
export function surface(x, z) {
  const [d] = nearestRoad(x, z);
  if (d < -0.3) return 'slate';
  if (d < 0.1) return 'stone';
  if (z <= -18 && x < 181 && x > -157 && z > -93) return Math.abs(z + 23) < 1.1 ? 'stone' : 'path';
  if (z <= 24 && x >= -151 && x < 172 && z > -19) return 'path';
  return 'turf';
}
export function nearRoad(x, z) {
  return (
    (x > 196 && z < 36) ||
    buildings.some((m) => Math.abs(x - m.x) < m.width / 2 + 1 && Math.abs(z - m.z) < m.depth / 2 + 1) ||
    nearestRoad(x, z)[0] < 1.4
  );
}
