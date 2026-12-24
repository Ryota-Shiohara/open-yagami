import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
const O = 'dist/lite/';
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
  brick: 'bc7750',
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
  let m = new T.Matrix4()
    .makeRotationY(angle)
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
  block(x, z, w, d, b.height, f, k, k === 'red' ? 2 : 0);
  if (id === '15') box('red', x - 8, b.height + 1, z + 4, 19, 2, 6);
  if (id === '11') for (let j = 0; j < 4; j++) box('white', x, j * 3.8 + 1, z2 + 0.7, 9, 0.42, 2.3);
  if (id === '07') box('roof', x, 2.4, 53, w, 4.8, 9);
  finish();
}
begin('14', '14棟 創想館', 0, 0, 1058);
const h = survey[1058].height;
block(-26, -0.28, 27.5, 30.2, h, 7, 'brick', 1);
block(30, -0.15, 22, 30, h, 7, 'brick', 1);
block(3.4, -8.4, 31.9, 13.5, h, 7, 'slate');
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
for (let i = 0; i < 17; i++) {
  box('stone', -4, 1.445 - i * 0.079, 3.7 + i * 0.9, 15, 2.89 - i * 0.158, 0.92);
  box('metal', -4, 2.9 - i * 0.158, 4.07 + i * 0.9, 15, 0.04, 0.11);
}
box('navy', -4, 3, 1, 16, 6, 5);
box('roof', -4, 6.18, 2.5, 17, 0.42, 6);
for (let j = -2; j <= 2; j++) box('lit', -4 + j * 2.55, 4, 3.55, 2.24, 3.72, 0.1);
finish();

begin('Ground', '構内・アプローチ', 0, 0);
box('turf', 39, -2.58, 0, 433, 5, 210);
for (let i = 0; i < 4; i++) box('leaf', i < 2 ? -90 : 87, 0.12, 30 + (i % 2) * 9, 108, 0.22, 5.8);
for (let i = 0; i < 24; i++) {
  let x = -150 + i * 13;
  if (Math.abs(x) < 21) continue;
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
tree(5, 18, 3.1);
tree(-13, 23, 3.6);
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
