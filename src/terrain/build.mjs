import { lectureHall, sosokan } from './architecture.mjs';
import { ground, nearRoad, base, buildings, survey, sportY } from './terrain.mjs';
import { landscape } from './landscape.mjs';
let lift = 0;
import { types, textureUV, pack } from './materials.mjs';
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { credits } from '../export.mjs';
import fs from 'node:fs';
const O = 'dist/terrain/';
fs.mkdirSync(O, { recursive: true });

const scene = new T.Scene(),
  pi = Math.PI;
scene.name = 'Yagami Campus';
scene.userData = {
  ...credits,
  terrainSource:
    '国土地理院 標高タイル DEM5A を加工 https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29095/12917.txt',
  datum:
    'Y=0 at 25.1m. Experimental grading. Roads and bridges approximate. 国土地理院 地理院タイル（標準地図・全国最新写真）参照。',
  units: 'm',
  axis: '+Y up, +Z toward Hiyoshi approach, north approx (-0.375,0,-0.927)',
};
let seed = 71,
  rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const palette = {
  ceramic: 'dda99c',
  paving: '984f48',
  stucco: 'ece3ce',
  panel: 'c5cfd4',
  pane: '9ed6ff',
  clear: '9accea',
  frost: 'c3d8e2',
  porcelain: 'd3cec1',
  ink: '182432',
  sash: '0c4493',
  timber: '96502b',
  lantern: 'ffbd58',
  mirror: '8db4d3',
  silver: 'd0d9de',
  stone: 'e2dacb',
  roof: 'aebac1',
  white: 'f8f6e8',
  metal: '748898',
  brick: 'a77762',
  tile: 'c89f88',
  rose: 'd29b91',
  blue: '122e61',
  hall: 'a4d6ec',
  orange: 'ff833a',
  ruby: 'df1741',
  lemon: 'ffd358',
  jade: '16b69c',
  cobalt: '0479d2',
  iris: '714bc3',
  red: 'c75335',
  wood: '73432e',
  navy: '193750',
  glass: '396587',
  sky: '599abc',
  lit: 'ffdc96',
  aqua: 'b3daea',
  path: 'a6a39b',
  turf: '659d69',
  dark: '274638',
  leaf: '398059',
  lime: '78ac57',
  moss: 'a0b953',
  tennis: '38999b',
  pitch: 'c8ae78',
  lamp: 'fff1b8',
  slate: '51626d',
};
const mat = {},
  manifest = [];
for (let [key, hex] of Object.entries(palette)) {
  let light = ['lamp', 'lit', 'lantern'].includes(key);
  mat[key] = new T.MeshStandardMaterial({
    name: key,
    color: '#' + hex,
    metalness: ['metal', 'glass', 'sky'].includes(key) ? 0.3 : 0.02,
    roughness: 0.63,
    emissive: light ? '#' + hex : 0,
    emissiveIntensity: light ? 0.25 : 0,
  });
}
let pool = {},
  group;
const cube = new T.BoxGeometry(),
  treegeo = new T.IcosahedronGeometry(1, 0),
  pole = new T.CylinderGeometry(1, 1, 1, 7);
function begin(id, label, x, z, src) {
  group = new T.Group();
  group.position.set(x, base[id] ?? (['Zelkova', 'Illumination'].includes(id) ? base['14'] : 0), z);
  group.name = id.length <= 3 ? 'Bldg_' + id : id;
  group.userData = {
    label,
    sourceId: survey[src]?.gml || 'illustrative',
    height: survey[src]?.height || null,
  };
  scene.add(group);
  pool = {};
  if (id.length <= 3) manifest.push(buildings.find((b) => b.id === id));
}
function finish() {
  for (let [key, a] of Object.entries(pool)) {
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(a.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(a.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(a.uv, 2));
    g.setIndex(a.i);
    let mesh = new T.Mesh(g, mat[key]);
    mesh.name = group.name + '_' + key;
    group.add(mesh);
  }
}
const v = new T.Vector3(),
  n = new T.Vector3();
function add(g, key, x, y, z, w, h, d, angle = 0) {
  if (group.name === 'Sports') y += z < -3 ? sportY(-60) : sportY(18);
  if (['Ginkgo', 'HillsideTrees'].includes(group.name)) y += lift;
  let a = (pool[key] ??= { p: [], n: [], i: [], uv: [] }),
    base = a.p.length / 3;
  let m = (
    angle.isQuaternion
      ? new T.Matrix4().makeRotationFromQuaternion(angle)
      : new T.Matrix4().makeRotationY(angle)
  )
    .scale(new T.Vector3(w, h, d))
    .setPosition(x - group.position.x, y, z - group.position.z);
  let nm = new T.Matrix3().getNormalMatrix(m);
  for (let j = 0; j < g.attributes.position.count; j++) {
    v.fromBufferAttribute(g.attributes.position, j).applyMatrix4(m);
    n.fromBufferAttribute(g.attributes.normal, j).applyMatrix3(nm).normalize();
    a.uv.push(
      ...textureUV(
        types[key] ?? 0,
        v.x + group.position.x,
        v.y,
        v.z + group.position.z,
        n.x,
        n.y,
        n.z,
        g.attributes.uv.getX(j),
      ),
    );
    a.p.push(v.x, v.y, v.z);
    a.n.push(n.x, n.y, n.z);
  }
  for (let j = 0; j < (g.index?.count ?? g.attributes.position.count); j++)
    a.i.push(base + (g.index ? g.index.getX(j) : j));
}
const box = (...a) => add(cube, ...a),
  cy = (k, x, y, z, r, h) => add(new T.CylinderGeometry(1, 1, 1, 64), k, x, y, z, r, h, r);
const glass = () =>
  ['navy', 'glass', 'sky', 'lit', 'glass', 'aqua', 'navy', 'lit'][Math.floor(rnd() * 8)];
function line(k, x, z, X, Z, w, y = 0.16, h = 0.12) {
  box(k, (x + X) / 2, y, (z + Z) / 2, Math.hypot(X - x, Z - z), h, w, -Math.atan2(Z - z, X - x));
}
function roof(x, z, w, d, h) {
  box('roof', x, h, z, w + 0.36, 0.24, d + 0.36);
  for (let s of [-1, 1]) {
    box('stone', x, h + 0.31, z + (s * d) / 2, w, 0.55, 0.18);
    box('stone', x + (s * w) / 2, h + 0.31, z, 0.19, 0.55, d);
  }
  box('metal', x - w * 0.21, h + 0.92, z - 1.8, w * 0.19, 1.78, d * 0.29);
  for (let j = 0; j < Math.ceil(w / 10); j++) {
    box('white', x - w * 0.03 + j * 3.05, h + 0.53, z - 2, 2.42, 0.86, 2);
    box('slate', x - w * 0.03 + j * 3.05, h + 1, z - 2, 1.5, 0.12, 1.55);
  }
}
import { pilotis } from './pilotis.mjs';
function block(x, z, w, d, h, f, k, style = 0) {
  const dh = h / f;
  const bottom = group.name === 'Bldg_24' ? dh : 0;
  box(k, x, (h + bottom) / 2, z, w, h - bottom, d);
  if (bottom) pilotis(box, x, z, w, d, h, dh);
  for (let sign of [-1, 1])
    for (let side = 0; side < 2; side++) {
      const L = side ? d : w,
        cols = Math.max(2, Math.round(L / (style === 1 ? 3.48 : 4.35))),
        dx = L / cols;
      function plane(col, u, y, depth, width, height, thick) {
        // Skip the 1F facade after sampling glass() so the seeded window
        // colours of all subsequent buildings stay unchanged.
        if (y < bottom) return;
        let offset = sign * ((side ? w : d) / 2 + depth);
        box(
          col,
          x + (side ? offset : u),
          y,
          z + (side ? u : offset),
          side ? thick : width,
          height,
          side ? width : thick,
        );
      }
      for (let r = 0; r < f; r++) {
        plane('navy', 0, (r + 0.55) * dh, 0.04, L - 0.22, dh * 0.75, 0.1);
        for (let j = 0; j < cols; j++) {
          let cx = (j + 0.5) * dx - L / 2;
          plane(glass(), cx, (r + 0.56) * dh, 0.116, dx - 0.29, dh * 0.64, 0.077);
          plane(style === 1 ? 'metal' : 'white', cx, (r + 0.55) * dh, 0.18, 0.09, dh * 0.7, 0.076);
        }
        plane(
          style === 1 ? 'brick' : style === 2 ? 'red' : 'stone',
          0,
          (r + 0.13) * dh,
          0.22,
          L + 0.38,
          0.39,
          0.51,
        );
        if (style === 1) plane('metal', 0, (r + 0.78) * dh, 0.17, L, 0.081, 0.13);
      }
      for (let j = 0; j <= cols; j += style === 1 ? 2 : 1)
        plane(k, j * dx - L / 2, (h + bottom) / 2, 0.25, style === 1 ? 0.68 : 0.26, h - bottom, 0.53);
    }
  roof(x, z, w, d, h);
}
function rod(k, A, B, r) {
  const a = new T.Vector3(...A),
    b = new T.Vector3(...B),
    mid = a.clone().lerp(b, 0.5),
    dir = b.sub(a);
  add(
    pole,
    k,
    ...mid.toArray(),
    r,
    dir.length(),
    r,
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
  );
}
import { teachingWing } from './teaching-wing.mjs';
function lab(x, z, w, d, h) {
  const { glazedBay } = teachingWing({ box, rod }, x, z, w, d, h);
  roof(x, z, w, d, h);
  for (let s of [-1, 1])
    for (let i = 0; i < 14; i++) {
      let X = x + ((i - 6.5) * w) / 14,
        Z = z + (s * d) / 2;
      for (let j = 0; j < 2; j++) {
        if (s > 0 && j === 0 && glazedBay(i)) continue;
        let y = (j * h) / 2 + 1.92;
        box('metal', X, y, Z, 5.24, 2.5, 0.12);
        for (let a = 0; a < 4; a++) {
          box(
            !j && i % 3 === 1 ? 'lit' : a === 0 || a === 3 ? 'navy' : 'roof',
            X + (a - 1.5) * 1.29,
            y - 0.21,
            Z + 0.09 * s,
            1.246,
            1.92,
            0.074,
          );
          box('white', X + (a - 1.5) * 1.29, y - 0.29, Z + s * 0.136, 1.28, 0.045, 0.048);
        }
        for (let a = 0; a < 4; a++)
          add(
            treegeo,
            'stone',
            X + (i % 2 ? 1 : -1) * 1.3 + (a - 1.5) * 0.54,
            y + 0.99,
            Z + s * 0.14,
            0.15,
            0.15,
            0.094,
          );
        box('navy', X - (i % 2 ? 1 : -1) * 1.3, y + 0.99, Z + s * 0.09, 2.5, 0.39, 0.07);
        box('white', X, y + 1.24, Z + s * 0.16, 5.27, 0.12, 0.35);
      }
      cy(i % 4 ? 'metal' : 'navy', X - 2.81, 3.98, Z + s * 0.22, 0.063, 7.87);
      box('roof', X - 2.81, 7.82, Z + s * 0.22, 0.3, 0.4, 0.3);
      if (s > 0)
        for (let j = -1; j <= 1; j++)
          add(treegeo, j ? 'leaf' : 'dark', X + 1.62 * j, 0.67, Z + 1.16, 0.89, 0.79, 0.78);
    }
  line('slate', x - w / 2, 18, x + w / 2, 18, 5, 0.15);
  for (let j of [16, 17.2]) line('orange', x - w / 2, j, x + w / 2, j, 0.084, 0.226, 0.018);
  for (let j = 1; j < w; j += 2)
    line('orange', x - w / 2 + j - 1, 16, x - w / 2 + j, 17.2, 0.082, 0.227, 0.018);
}
function passage(h) {
  box('porcelain', -4, 1.56, -0.1, 16, 3.12, 18.22);
  box('slate', -1.6, (h + 9) / 2, -11.9, 12.5, h - 9, 6.4);

  for (let j = 0; j <= 5; j++) {
    let y = 9.3 + j * 3.84;
    box('roof', -4.45, y, -3.4, 15.7, 0.55, 11.6);
    box('white', -4.45, y + 0.18, 2.43, 15.71, 0.16, 0.21);
    if (j === 5) break;
    box('mirror', -4.45, y + 1.93, -5, 15.7, 3.34, 7.4);
    for (let x of [-7, -2, 2]) cy('white', x, y + 1.92, 1, 0.32, 3.4);
    for (let i = 0; i < 12; i++) {
      let x = -11.6 + i * 1.3;
      box('pane', x, y + 1.92, 2.09, 1.27, 3.29, 0.09);
      box('metal', x - 0.65, y + 1.92, 2.14, 0.049, 3.34, 0.13);
      box('roof', x, y + 3.33 - 0.14 * (j % 2), 2.15, 1.28, 0.43 + 0.28 * (j % 2), 0.07);
      box('white', x, y + 1.04, 2.17, 1.31, 0.035, 0.07);
    }
  }
  box('white', -4.4, 8.98, -3.3, 15.8, 0.14, 11.4);
  box('stone', -10.85, 8.99, 9.5, 4, 0.43, 15);
  for (let x of [-10.1, 1.64])
    for (let z of [-6, -0.5, 4.8, 9.4, 15.3]) {
      if (x > 0 && z > 0) continue;
      let y = Math.min(3.16, 0.1 + ((18.4 - z) * 0.17) / 0.52);
      cy('rose', x, (9 + y) / 2, z, 0.48, 9 - y);
      cy('roof', x, y + 0.18, z, 0.505, 0.39);
      cy('metal', x, 8.74, z, 0.54, 0.17);
    }
  for (let i = 0; i < 18; i++) {
    let z = 18.1 - i * 0.52,
      y = 0.1 + 0.17 * (i + 1);
    box('porcelain', -4.15, y / 2, z, 13.9, y, 0.524);
    box('metal', -4.15, y, z + 0.222, 13.9, 0.027, 0.085);
    if (i % 3 === 0) cy('metal', 2.56, y + 0.48, z, 0.04, 0.96);
  }
  for (let y of [0.64, 1.19]) rod('roof', [2.56, y, 18.23], [2.56, y + 3.02, 9], 0.053);
  for (let z = -7; z < 2; z += 2.7) for (let x = -10; x < 3; x += 3) cy('lamp', x, 8.887, z, 0.14, 0.05);
  box('brick', 3.17, 1.87, 11, 0.73, 3.74, 11);
  box('stone', 3.17, 3.78, 11, 0.85, 0.14, 11);
}
import { library } from './library.mjs';
const list = [
  ['07', 1012, 4, 'stone'],
  ['11', 2467, 4, 'stone'],
  ['12', 2240, 2, 'stone'],
  ['15', 1043, 2, 'red'],
  ['16A', 1060, 4, 'stone'],
  ['16B', 1076, 2, 'roof'],
  ['16D', 1052, 4, 'red'],
  ['22', 2276, 5, 'stone'],
  ['23', 1056, 5, 'white'],
  ['24', 1056, 5, 'white'],
  ['25', 1056, 5, 'white'],
  ['26', 1056, 5, 'stone'],
  ['27', 1063, 1, 'stone'],
  ['31', 2392, 2, 'stone'],
  ['32', 2351, 2, 'stone'],
  ['34', 1053, 4, 'slate'],
  ['35', 1040, 1, 'white'],
  ['36', 1022, 2, 'roof'],
];
import { researchEntrance } from './research-entrance.mjs';
const names = {
  '07': 'テクノロジーセンター',
  11: '教室棟',
  12: '教室棟',
  15: '松下記念図書館',
  '16A': '厚生棟',
  '16B': '課外活動棟',
  '16D': 'リサーチセンター',
  27: '体育館',
  36: '産学官連携棟',
};
import { coOp } from './co-op.mjs';
for (let [id, src, f, k] of list) {
  const b = survey[src],
    { x, z, width: w, depth: d, angleXZ } = buildings.find((m) => m.id === id);
  begin(id, id + '棟 ' + (names[id] || '教育研究棟'), x, z, src);
  if (id === '16A') coOp({ box, roof, glass, rod, add }, x, z, w, d, b.height, base[id]);
  else if (id === '11') {
    const m = buildings.find((b) => b.id === id);
    Object.assign(group.userData, { levels: m.levels, entrance: m.entrance });
    lectureHall({ box, roof, glass, cy }, m);
  } else if (id === '12') lab(x, z, w, d, b.height);
  else if (id === '15') library({ box, glass, roof }, x, z, w, d, b.height);
  else block(x, z, w, d, b.height, f, k, k === 'red' ? 2 : 0);
  if (id === '07') box('roof', x - 1, 2.4, 52.7, 37.2, 4.8, 9.7);
  if (id === '36') block(161.1, -63.2, 13, 9.6, b.height, f, k);
  if (id === '31') box('stone', x - 5, 3.8, -78.5, 9.5, 7.6, 3.2);
  if (id === '16D') box('red', x - 4.4, 8.2, 5.5, 8.8, 16.4, 2.7);
  if (id === '23' || id === '25') researchEntrance(box, id, x, z, w, d);
  for (const data of Object.values(pool)) {
    const a = (angleXZ * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a);
    for (const arr of [data.p, data.n])
      for (let j = 0; j < arr.length; j += 3) {
        const X = arr[j],
          Z = arr[j + 2];
        arr[j] = X * c - Z * s;
        arr[j + 2] = X * s + Z * c;
      }
  }
  finish();
}
import { yil } from './yil.mjs';
begin('YIL', 'Yagami Innovation Laboratory', 141, -55.5);
group.userData.height = 8.6;
group.userData.interior = '1F furniture added by ri0103. Approximate layout, reference https://yil.st.keio.ac.jp/about/';
yil({ box, cy, add, rod });
finish();
begin('14', '14棟 創想館', 0, 0, 1058);
const h = survey[1058].height;
sosokan({ box, line, add, glass, passage, cy, rod }, h);
finish();

import { connect } from './bridges.mjs';
connect({ begin, finish, box });
landscape({ add, box, rod, begin, finish });
begin('Sports', 'グラウンド・テニスコート', 220, -27);
box('pitch', 225, 0.03, -40, 56, 0.2, 72);
for (let s of [-1, 1]) {
  box('white', 225 + s * 23, 0.15, -40, 0.15, 0.03, 62);
  box('white', 225, 0.15, -40 + s * 31, 46, 0.03, 0.15);
  box('white', 225, 0.15, -40 + s * 21, 21, 0.03, 0.15);
  for (let a of [-1, 1]) box('white', 225 + a * 10.5, 0.15, -40 + s * 26, 0.15, 0.03, 10);
}
box('white', 225, 0.15, -40, 46, 0.03, 0.15);
add(new T.RingGeometry(7.83, 8, 50).rotateX(-pi / 2), 'white', 225, 0.16, -40, 1, 1, 1);
for (let x of [205, 221, 237]) {
  box('tennis', x, 0.1, 19, 15, 0.2, 33);
  for (let j of [-1, 1]) {
    box('white', x + 5.6 * j, 0.23, 19, 0.14, 0.05, 24);
    box('white', x, 0.23, 19 + j * 11.9, 11.3, 0.05, 0.14);
    box('white', x, 0.23, 19 + j * 6, 11.3, 0.05, 0.13);
  }
  box('white', x, 0.68, 19, 12, 0.9, 0.11);
}
finish();
begin('Ginkgo', '並木・植栽', 0, 0);
function tree(x, z, r) {
  if (['Ginkgo', 'HillsideTrees'].includes(group.name)) {
    if (nearRoad(x, z)) return;
    lift = ground(x, z) - 0.1;
  }
  add(pole, 'wood', x, r * 0.68, z, 0.18, 1.36 * r, 0.18);
  if (Math.abs(x) < 36 && z > 20) {
    for (let i = 0; i < 88; i++) {
      let a = 2.4 * i,
        u = 2 * rnd() - 1,
        q = Math.sqrt(1 - u * u) * r * 0.82;
      add(
        treegeo,
        i % 2 ? 'dark' : 'leaf',
        x + Math.cos(a) * q,
        r * (1.53 + u * 0.92),
        z + Math.sin(a) * q,
        r * 0.32,
        r * 0.35,
        r * 0.29,
        a,
      );
    }
  }
  for (let j = 0; j < 3; j++)
    add(
      treegeo,
      ['dark', 'leaf', 'lime', 'moss'][Math.floor(rnd() * 2) + (j % 3)],
      x + (rnd() - 0.5) * r * 0.84,
      r * (1.28 + j * 0.27),
      z + (rnd() - 0.5) * r * 0.84,
      r * 0.82,
      r * 0.95,
      r * 0.87,
      rnd() * pi,
    );
}
for (let side of [-1, 1]) {
  for (let j = 0; j < 12; j++)
    tree(13 - Math.max(0, j - 5) * 0.48 + side * 6.6, 32 + j * 5.3, 2.72 + rnd() * 0.67);
  for (let j = 0; j < 71; j++)
    tree(-172 + j * 5, side === 1 ? -98 + rnd() * 4 : -22 + rnd() * 3, 1.8 + rnd() * 1.26);
}
for (let j = 0; j < 140; j++) {
  let x = -168 + rnd() * 340;
  if (x > -12 && x < 23) continue;
  let z = x < 0 ? 54 - 0.19 * x : 45 + rnd() * 4;
  tree(x, z + rnd() * 12, 2.55 + rnd() * 2.5);
}
for (let j = 0; j < 28; j++) tree(-169 + rnd() * 7, -83 + 5 * j, 4 + rnd() * 2);
for (let j = 0; j < 27; j++) tree(178, -100 + 4.7 * j, 2.5);
for (let i = 0; i < 43; i++) {
  let x = -158 + rnd() * 132;
  if (x < -151 || x > -124) tree(x, 36 + rnd() * 12, 2.6 + rnd() * 1.5);
}
tree(-13, 23, 3.6);
finish();
begin('Zelkova', '創想館前の欅', 0, 0);
const bulbs = [];
function lightBranch(a, b, r) {
  rod('wood', a, b, r);
  let A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    axis = B.clone().sub(A),
    q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize());
  for (let i = 0; i < axis.length() * 11; i++) {
    let t = i / 11 / axis.length(),
      theta = i * 0.9;
    bulbs.push(
      new T.Vector3(Math.sin(theta) * (r + 0.04), 0, Math.cos(theta) * (r + 0.04))
        .applyQuaternion(q)
        .add(A.clone().lerp(B, t))
        .toArray(),
    );
  }
}
lightBranch([4.36, 0, 17.7], [4, 4, 17.5], 0.38);
for (let j = 0; j < 9; j++) {
  let a = j * 2.4,
    B = [4 + Math.sin(a) * 1.65, 5.8 + 2 * rnd(), 17.5 + Math.cos(a) * 1.68];
  lightBranch([4.1, 3.35, 17.5], B, 0.158);
  for (let i = 0; i < 3; i++) {
    let b = a + i * 0.6 - 0.6,
      D = [B[0] + Math.sin(b) * 2, B[1] + 1 + rnd() * 2.8, B[2] + Math.cos(b) * 2];
    lightBranch(B, D, 0.073);
    for (let l = 0; l < 62; l++)
      add(
        treegeo,
        ['dark', 'leaf', 'lime'][l % 3],
        D[0] + rnd() * 3.6 - 1.8,
        D[1] + rnd() * 3 - 1.5,
        D[2] + rnd() * 3 - 1.5,
        0.22 + rnd() * 0.42,
        0.39,
        0.51,
        rnd() * pi,
      );
  }
}
finish();
begin('Illumination', '欅・手すりの電飾', 0, 0);
for (let i = 0; i < 95; i++)
  bulbs.push([2.56 + 0.062 * Math.sin(i), 1.19 + i * 0.032 + 0.062 * Math.cos(i), 18.23 - i * 0.098]);
for (let p of bulbs) add(treegeo, 'lamp', ...p, 0.036, 0.04, 0.036);
finish();
begin('HillsideTrees', '斜面の植栽', 0, 0);
for (let i = 0; i < 230; i++) {
  const x = -175 + rnd() * 423,
    z = 35 + rnd() * 74;
  if ((x > 192 && z < 82) || nearRoad(x, z) || ground(x, z) < -17.4) continue;
  tree(x, z, 1.3 + rnd() * 2.2);
}
finish();
fs.writeFileSync(O + 'buildings.json', JSON.stringify(manifest, null, 2));
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const exporter = new GLTFExporter();
exporter.register((writer) => ({
  beforeParse() {
    writer.json.asset.copyright = [
      credits.creator,
      'CC BY 4.0',
      credits.license,
      credits.source,
      credits.url,
      scene.userData.terrainSource,
    ].join(' · ');
  },
}));
const result = await exporter.parseAsync(scene, { binary: true });
pack(result, O);
process.argv[2] = 'dist/terrain';
await import('./viewer.mjs');
