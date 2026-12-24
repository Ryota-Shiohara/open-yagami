import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
const O = 'dist/festival/';
const survey = JSON.parse(fs.readFileSync('data/survey.json'));
const scene = new T.Scene(),
  pi = Math.PI,
  source =
    '国土交通省 Project PLATEAU 横浜市 2024年度 港北区LOD1を加工。慶應義塾 矢上キャンパスマップ参照。外装・地形等は概略。';
scene.name = 'Yagami Campus';
scene.userData = {
  source,
  url: 'https://api.plateauview.mlit.go.jp/datacatalog/3dtiles/14109-bldg-lod1-latest/tileset.json',
  units: 'm',
  axis: '+Y up, +Z toward Hiyoshi approach, north approx (-0.375,0,-0.927)',
};
let seed = 71,
  rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const palette = {
  stone: 'e2dacb',
  roof: 'aebac1',
  white: 'f8f6e8',
  metal: '748898',
  brick: 'b17a6d',
  tile: 'c89f88',
  rose: 'be8276',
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
  let light = ['lamp', 'lit'].includes(key);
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
  group.position.set(x, 0, z);
  group.name = id.length <= 3 ? 'Bldg_' + id : id;
  group.userData = {
    label,
    sourceId: survey[src]?.gml || 'illustrative',
    height: survey[src]?.height || null,
  };
  scene.add(group);
  pool = {};
  if (id.length <= 3) manifest.push({ id, label, x, z, ...group.userData });
}
function finish() {
  for (let [key, a] of Object.entries(pool)) {
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(a.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(a.n, 3));
    g.setIndex(a.i);
    let mesh = new T.Mesh(g, mat[key]);
    mesh.name = group.name + '_' + key;
    group.add(mesh);
  }
}
const v = new T.Vector3(),
  n = new T.Vector3();
function add(g, key, x, y, z, w, h, d, angle = 0) {
  let a = (pool[key] ??= { p: [], n: [], i: [] }),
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
function block(x, z, w, d, h, f, k, style = 0) {
  box(k, x, h / 2, z, w, h, d);
  const dh = h / f;
  for (let sign of [-1, 1])
    for (let side = 0; side < 2; side++) {
      const L = side ? d : w,
        cols = Math.max(2, Math.round(L / (style === 1 ? 3.48 : 4.35))),
        dx = L / cols;
      function plane(col, u, y, depth, width, height, thick) {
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
        plane(k, j * dx - L / 2, h / 2, 0.25, style === 1 ? 0.68 : 0.26, h, 0.53);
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
function portal(x, z) {
  box('white', x, 9.7, z + 3, 14, 1.25, 6.6);
  for (let s of [-1, 1]) box('white', x + s * 6.62, 4.55, z + 5.86, 0.68, 9.1, 0.78);
  for (let i = -7; i <= 7; i++) box('roof', x + i * 0.85, 8.94, z + 3, 0.13, 0.28, 5.9);
  for (let j = 0; j < 8; j++) box('roof', x, 8.94, z + j * 0.82, 12, 0.28, 0.12);
  box('blue', x, 4.55, z + 1, 12, 9, 0.59);
  for (let j = 0; j < 7; j++)
    for (let i = -5; i <= 5; i++)
      box(
        j < 2 && Math.abs(i) < 3 ? 'navy' : j == 4 ? 'aqua' : 'glass',
        x + i * 1.07,
        0.75 + j * 1.23,
        z + 1.32,
        1,
        1.14,
        0.07,
      );
  box('blue', x, 2.61, z + 1.43, 5.55, 0.42, 0.32);
  box('tile', x, 0.12, z + 4, 14, 0.14, 6.2);
  for (let i = 0; i < 19; i++) {
    let Z = z + 2 + i * 0.29,
      Y = 3.92 - i * 0.2;
    box('roof', x - 9, Y, Z, 2.25, 0.24, 0.32);
    if (i % 3 == 0) rod('blue', [x - 8, Y, Z], [x - 8, Y + 1, Z], 0.034);
  }
  rod('blue', [x - 8, 4.92, z + 2], [x - 8, 1.32, z + 7.22], 0.045);
  box('cobalt', x - 6, 1.13, z + 3, 1.22, 1.89, 0.83);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 3; j++)
      box(
        ['lamp', 'red', 'aqua'][i % 3],
        x - 6.46 + i * 0.13,
        1.37 + j * 0.22,
        z + 3.43,
        0.088,
        0.16,
        0.036,
      );
  box('navy', x - 6, 0.54, z + 3.43, 0.79, 0.19, 0.04);
  for (let j = 0; j < 4; j++) box('white', x - 7.2 - j * 0.55, 0.57, z + 3, 0.49, 0.94, 0.65);
  tree(x - 5, z + 10, 3.3);
}
function lab(x, z, w, d, h) {
  box('stone', x, h / 2, z, w, h, d);
  roof(x, z, w, d, h);
  for (let s of [-1, 1])
    for (let i = 0; i < 14; i++) {
      let X = x + ((i - 6.5) * w) / 14,
        Z = z + (s * d) / 2;
      for (let j = 0; j < 2; j++) {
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
  block(3.4, -12, 31.9, 6, h, 7, 'slate');
  box('tile', -4, 1.58, -0.1, 16, 3.16, 18.22);
  box('brick', -11.1, 18.85, 7, 3.98, 19.4, 20);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 4; i++) {
      let y = 11.1 + j * 3.7,
        z = 4 + i * 3.4;
      box((i + j) % 3 ? 'navy' : 'lit', -9.08, y, z, 0.12, 1.78, 1.26);
      box('metal', -8.99, y - 0.9, z, 0.24, 0.11, 1.41);
    }
  for (let j = 0; j <= 5; j++) {
    let y = 9.3 + j * 3.84;
    box('roof', -4.45, y, -3.4, 15.7, 0.55, 11.6);
    box('white', -4.45, y + 0.18, 2.43, 15.71, 0.16, 0.21);
    if (j === 5) break;
    box('navy', -4.45, y + 1.93, -3.32, 15.7, 3.34, 10.74);
    for (let i = 0; i < 12; i++) {
      let x = -11.6 + i * 1.3;
      box('hall', x, y + 1.92, 2.09, 1.27, 3.29, 0.09);
      box('metal', x - 0.65, y + 1.92, 2.14, 0.049, 3.34, 0.13);
      box('roof', x, y + 3.33 - 0.14 * (j % 2), 2.15, 1.28, 0.43 + 0.28 * (j % 2), 0.07);
      box('white', x, y + 1.04, 2.17, 1.31, 0.035, 0.07);
    }
  }
  box('white', -4.4, 8.98, -3.3, 15.8, 0.14, 11.4);
  box('stone', -10.85, 8.99, 9.5, 4, 0.43, 15);
  for (let x of [-10.1, 1.64])
    for (let z of [-6, -0.5, 5, 10.5, 16]) {
      if (x > 0 && z > 0) continue;
      let y = Math.min(3.16, 0.1 + ((18.4 - z) * 0.17) / 0.52);
      cy('rose', x, (9 + y) / 2, z, 0.48, 9 - y);
      cy('roof', x, y + 0.18, z, 0.505, 0.39);
      cy('metal', x, 8.74, z, 0.54, 0.17);
    }
  for (let i = 0; i < 18; i++) {
    let z = 18.1 - i * 0.52,
      y = 0.1 + 0.17 * (i + 1);
    box('tile', -4.15, y / 2, z, 13.9, y, 0.524);
    box('stone', -4.15, y, z + 0.22, 13.9, 0.021, 0.079);
    if (i % 3 === 0) cy('metal', 2.56, y + 0.48, z, 0.04, 0.96);
  }
  for (let y of [0.64, 1.19]) rod('roof', [2.56, y, 18.23], [2.56, y + 3.02, 9], 0.053);
  for (let z = -7; z < 2; z += 2.7) for (let x = -10; x < 3; x += 3) cy('lamp', x, 8.887, z, 0.14, 0.05);
  box('brick', 3.17, 1.87, 11, 0.73, 3.74, 11);
  box('stone', 3.17, 3.78, 11, 0.85, 0.14, 11);
}
const list = [
  ['07', 1012, 4, 'stone'],
  ['11', 2467, 4, 'stone'],
  ['12', 2240, 2, 'stone'],
  ['15', 1043, 2, 'red'],
  ['16A', 1060, 4, 'stone'],
  ['16B', 1076, 2, 'roof'],
  ['16D', 1052, 4, 'red'],
  ['22', 2276, 5, 'stone'],
  ['23', 1056, 5, 'white', -79, -19],
  ['24', 1056, 5, 'white', -12, 34],
  ['25', 1056, 5, 'white', 40, 106],
  ['26', 1056, 5, 'stone', 113, 164],
  ['27', 1063, 1, 'stone'],
  ['31', 2392, 2, 'stone'],
  ['32', 2351, 2, 'stone'],
  ['34', 1053, 5, 'slate'],
  ['35', 1040, 1, 'white'],
  ['36', 1022, 2, 'roof'],
];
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
for (let [id, src, f, k, l, r] of list) {
  let b = survey[src],
    [x1, x2, z1, z2] = b.bounds;
  if (l !== undefined) {
    x1 = l;
    x2 = r;
    z1 = -45;
    z2 = -28;
  }
  if (id === '16B') {
    x1 = 134;
    x2 = 145;
  }
  let x = (x1 + x2) / 2,
    z = (z1 + z2) / 2,
    w = x2 - x1 - 0.9,
    d = z2 - z1 - 0.9;
  begin(id, id + '棟 ' + (names[id] || '教育研究棟'), x, z, src);
  if (id === '12') lab(x, z, w, d, b.height);
  else block(x, z, w, d, b.height, f, k, k === 'red' ? 2 : 0);
  if (id === '15') box('red', x - 8, b.height + 1, z + 4, 19, 2, 6);
  if (id === '11') portal(x, z2);
  if (id === '07') box('roof', x, 2.4, 53, w, 4.8, 9);
  finish();
}
begin('14', '14棟 創想館', 0, 0, 1058);
const h = survey[1058].height;
block(-26, -0.28, 27.5, 30.2, h, 7, 'brick', 1);
block(30, -0.15, 22, 30, h, 7, 'brick', 1);
passage(h);
for (let [x, w] of [
  [-25, 25.4],
  [28.7, 19.2],
]) {
  box('brick', x, 4.25, 17, w, 0.76, 4.7);
  for (let j = -1; j <= 1; j++) box('brick', x + j * (w / 2 - 0.45), 2.1, 18.9, 0.68, 4.2, 0.68);
}
const R = 8.27;
cy('glass', 11, 15, 3, R, 30);
for (let j = 0; j < 7; j++) {
  let y = 2.42 + j * 4.22;
  cy('metal', 11, y, 3, R + 0.14, 0.25);
  cy('aqua', 11, y + 0.24, 3, R + 0.067, 0.16);
  cy('white', 11, y + 1.03, 3, R + 0.09, 0.074);
  for (let k = 0; k < 32; k++) {
    let a = (k * pi) / 16;
    box(
      (k + 3 * j) % 11 === 0 ? 'lit' : k % 4 === 2 ? 'sky' : 'glass',
      11 + R * Math.sin(a),
      y - 1.6,
      3 + R * Math.cos(a),
      1.53,
      2.86,
      0.019,
      a,
    );
  }
}
for (let k = 0; k < 32; k++) {
  let a = (k * pi) / 16;
  box(
    k % 4 ? 'metal' : 'white',
    11 + 8.32 * Math.sin(a),
    15,
    3 + 8.32 * Math.cos(a),
    k % 4 ? 0.092 : 0.21,
    30,
    0.23,
    a,
  );
}
cy('white', 11, 30.1, 3, 8.52, 0.4);
cy('roof', 11, 30.5, 3, 8.17, 0.5);
cy('metal', 11, 30.84, 3, 6.65, 0.22);
cy('sky', 11, 30.99, 3, 6.28, 0.22);
finish();

begin('Ground', '構内・アプローチ', 0, 0);
box('turf', 39, -2.58, 0, 433, 5, 210);
for (let i = 0; i < 4; i++) box('leaf', i < 2 ? -90 : 87, 0.12, 30 + (i % 2) * 9, 108, 0.22, 5.8);
for (let i = 0; i < 24; i++) {
  let x = -150 + i * 13;
  if (Math.abs(x) < 21 || x < -123) continue;
  box('wood', x, 0.51, 23.4, 3.86, 0.19, 1.05);
  for (let s of [-1, 1]) box('metal', x + s * 1.45, 0.27, 23.4, 0.21, 0.54, 0.86);
}
box('dark', 39, -7, 0, 430, 5, 207);
box('path', 13, -0.03, -24, 358, 0.15, 150);
for (let [x, z, X, Z, w] of [
  [6, 102, 6, 18, 8],
  [-145, 58, 1, 25, 7],
  [1, 25, 175, 34, 7],
  [175, 34, 234, 41, 6],
  [175, 37, 175, -102, 7],
  [-145, 58, -171, 70, 6],
  [6, 91, -145, 58, 6],
]) {
  line('slate', x, z, X, Z, w, 0.13);
  line('stone', x, z, X, Z, 0.13, 0.21);
}
for (let [x, z, X, Z] of [
  [-157, -23, 170, -23],
  [-82, -50, 163, -50],
  [36, -24, 36, -46],
  [90, 25, 90, -22],
  [-90, -85, -90, 32],
])
  line('stone', x, z, X, Z, 4.8, 0.14);
for (let [x, w] of [
  [-15.5, 6.8],
  [37, 5.8],
  [109.5, 6.9],
])
  box('metal', x, 9, -36, w, 17, 9);
box('stone', 115, 5.55, -19.6, 4, 5.21, 18);
for (let x of [-5, 17])
  for (let z = 28; z < 102; z += 13) {
    add(pole, 'metal', x, 2, z, 0.09, 4, 0.09);
    box('lamp', x, 4, z, 0.57, 0.7, 0.57);
  }
finish();
begin('Sports', 'グラウンド・テニスコート', 220, -27);
box('pitch', 222, 0.03, -58, 56, 0.2, 72);
for (let s of [-1, 1]) {
  box('white', 222 + s * 23, 0.15, -58, 0.15, 0.03, 62);
  box('white', 222, 0.15, -58 + s * 31, 46, 0.03, 0.15);
  box('white', 222, 0.15, -58 + s * 21, 21, 0.03, 0.15);
  for (let a of [-1, 1]) box('white', 222 + a * 10.5, 0.15, -58 + s * 26, 0.15, 0.03, 10);
}
box('white', 222, 0.15, -58, 46, 0.03, 0.15);
add(new T.RingGeometry(7.83, 8, 50).rotateX(-pi / 2), 'white', 222, 0.16, -58, 1, 1, 1);
for (let x of [205, 221, 237]) {
  box('tennis', x, 0.1, 3, 15, 0.2, 33);
  for (let j of [-1, 1]) {
    box('white', x + 5.6 * j, 0.23, 3, 0.14, 0.05, 24);
    box('white', x, 0.23, 3 + j * 11.9, 11.3, 0.05, 0.14);
    box('white', x, 0.23, 3 + j * 6, 11.3, 0.05, 0.13);
  }
  box('white', x, 0.68, 3, 12, 0.9, 0.11);
}
finish();
begin('Ginkgo', '並木・植栽', 0, 0);
function tree(x, z, r) {
  add(pole, 'wood', x, r * 0.68, z, 0.18, 1.36 * r, 0.18);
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
  for (let j = 0; j < 12; j++) tree(6 + side * 6.6, 30 + j * 6.4, 2.72 + rnd() * 0.67);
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
for (let j = 0; j < 27; j++) tree(187, -100 + 4.7 * j, 2.5);
for (let i = 0; i < 43; i++) {
  let x = -158 + rnd() * 132;
  tree(x, 36 + rnd() * 12, 2.6 + rnd() * 1.5);
}
tree(-13, 23, 3.6);
finish();
begin('StairArt', '階段装飾', 0, 0);
for (let j = 0; j < 18; j++)
  for (let i = 0; i < 84; i++) {
    let t = i / 84,
      u = j / 18;
    let b = 0.65 * t + 0.52 * u + 0.09 * Math.sin(12 * t + 4 * u) + 0.04 * Math.cos(u * 15);
    let k = ['ruby', 'red', 'orange', 'lemon', 'jade', 'cobalt', 'iris', 'blue'][
      Math.min(7, Math.max(0, Math.floor(b * 7)))
    ];
    for (let m = 0; m < 7; m++) {
      let r = Math.hypot((t - 0.45 - m * 0.058) * 2, u - 0.18 - 0.36 * Math.sin(m * 0.46));
      if (r < 0.125) k = ['ruby', 'iris', 'jade', 'lemon', 'red', 'cobalt', 'rose'][m];
    }
    if (j > 13 && Math.abs(u - 0.875 - 0.047 * Math.sin(t * 14)) < 0.034) k = 'white';
    box(k, -8.96 + (i + 0.5) * 0.12, 0.184 + j * 0.17, 18.369 - j * 0.52, 0.1201, 0.161, 0.019);
  }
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
    for (let l = 0; l < 12; l++)
      add(
        treegeo,
        ['dark', 'leaf', 'lime'][l % 3],
        D[0] + rnd() * 2 - 1,
        D[1] + rnd() * 2 - 1,
        D[2] + rnd() * 2 - 1,
        0.65 + rnd() * 0.44,
        0.78,
        0.94,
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
begin('Approach', '矢上坂', 0, 0);
const hill = (t, u, y = 0) => [
  6 - 46 * (1 - Math.cos(t)) + Math.cos(t) * u,
  0.17 - 5.1 * t + y,
  101 + 26 * Math.sin(t) + Math.sin(t) * u,
];
function ribbon(a, b, y, Y, k) {
  const g = new T.PlaneGeometry(1, 1, 1, 48),
    pos = g.attributes.position;
  for (let j = 0; j <= 48; j++) {
    let t = j * 0.038;
    pos.setXYZ(j * 2, ...hill(t, a, y));
    pos.setXYZ(j * 2 + 1, ...hill(t, b, Y));
  }
  g.computeVertexNormals();
  add(g, k, 0, 0, 0, 1, 1, 1);
}
ribbon(4, 17, 0, -3.4, 'dark');
ribbon(4, 5.8, 0.04, 0.04, 'path');
for (let i = 0; i < 30; i++) {
  let t = i * 0.06,
    p = hill(t, 9, -1.2);
  rod('wood', p, [p[0], p[1] + 6, p[2]], 0.2);
  for (let j = 0; j < 6; j++)
    add(
      treegeo,
      ['leaf', 'lime', 'dark'][j % 3],
      p[0] + rnd() * 3 - 1.5,
      p[1] + 4 + rnd() * 3,
      p[2] + rnd() * 3 - 1.5,
      2.5,
      2.75,
      2.44,
    );
}
ribbon(-5, 4, 0, 0, 'slate');
ribbon(-2.97, -2.86, 0.035, 0.035, 'orange');
ribbon(0.25, 0.34, 0.033, 0.033, 'white');
ribbon(-5, -3.5, 0.09, 0.09, 'path');
ribbon(-5, -5, 0, 0.53, 'stone');
ribbon(-5, -16, 0.52, 9.8, 'dark');
for (let j = 0; j < 48; j++) {
  let t = j * 0.038;
  for (let i = 0; i < 6; i++) {
    let P = (a, b) => hill(a, -5 - 1.8 * b, 0.57 + 1.52 * b);
    rod('metal', P(t, i), P(t + 0.038, i), 0.089);
    rod('metal', P(t, i), P(t, i + 1), 0.09);
  }
  let A = (s, y) => hill(t + s, -3.51, y);
  rod('white', A(0, 0), A(0, 0.72), 0.041);
  rod('white', A(0.014, 0), A(0.014, 0.72), 0.041);
  rod('white', A(0, 0.72), A(0.014, 0.72), 0.043);
  if (j % 3 === 1) {
    let p = hill(t, -11, 5.55);
    rod('wood', p, [p[0], p[1] + 5, p[2]], 0.24);
    for (let l = 0; l < 5; l++)
      add(
        treegeo,
        l % 2 ? 'leaf' : 'lime',
        p[0] + rnd() * 3 - 1.5,
        p[1] + 5 + rnd() * 2,
        p[2] + rnd() * 3 - 1.5,
        2.7,
        2.8,
        2.7,
      );
  }
}
finish();
fs.writeFileSync(O + 'buildings.json', JSON.stringify(manifest, null, 2));
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const result = await new GLTFExporter().parseAsync(scene, { binary: true });
fs.writeFileSync(O + 'Yagami.glb', Buffer.from(result));
