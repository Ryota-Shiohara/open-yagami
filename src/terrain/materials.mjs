import { createCanvas } from '@napi-rs/canvas';
import fs from 'node:fs';
export const types = {
  ceramic: 15,
  paving: 16,
  stucco: 17,
  panel: 18,
  pane: 19,
  frost: 19,
  clear: 19,
  porcelain: 7,
  glass: 1,
  sky: 1,
  aqua: 1,
  lit: 2,
  lamp: 3,
  path: 4,
  hall: 5,
  rose: 6,
  tile: 7,
  brick: 8,
  leaf: 9,
  dark: 9,
  lime: 9,
  moss: 9,
  wood: 10,
  slate: 11,
  turf: 12,
  metal: 13,
  blue: 13,
  roof: 14,
  white: 14,
};
const W = 512,
  tiles = [];
let seed = 145;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let k = 0; k < 20; k++) {
  const page = createCanvas(W, W),
    c = page.getContext('2d');
  const fill = (v, x = 0, y = 0, w = W, h = W) => {
    c.fillStyle = 'rgb(' + [v, v, v].join(',') + ')';
    c.fillRect(x, y, w, h);
  };
  fill(227);
  if ([6, 7, 8, 4].includes(k)) {
    let w = k === 6 ? 32 : k === 8 ? 64 : k === 4 ? 128 : 32,
      h = k === 6 ? 16 : k === 8 ? 16 : k === 4 ? 64 : 32;
    fill(86);
    for (let j = 0; j < W; j += h)
      for (let i = 0; i < W; i += w) {
        let a = 197 + rand() * 51;
        fill(a, i + 1, j + 1, w - 1, h - 1);
        fill(a - 32, i + 1, j + 1, w - 1, 1);
        fill(250, i + 1, j + h - 1, w - 1, 0.85);
      }
  }
  if ([1, 2, 5].includes(k)) {
    fill(152);
    for (let j = 0; j < 2; j++) {
      let y = j * 256;
      for (let i = 0; i < 6; i++) {
        let x = i * 85.33;
        fill(175 + rand() * 72, x + 2, y + 4, 82, 244);
        fill(147, x + 2, y + 2, 82, rand() * 93 + 12);
        fill(113, x + 2, y + 212, 83, 4);
        if (rand() < 0.5) fill(251, x + 11, y + 84, 50, 3);
        for (let v = 0; v < 4; v++)
          fill(115 + rand() * 60, x + rand() * 60, y + 180 + rand() * 24, 22, 25);
      }
    }
  }
  if (k === 9 || k === 12) {
    fill(54);
    for (let l = 0; l < 13400; l++) {
      let a = 65 + rand() * 181;
      c.fillStyle = 'rgb(' + [a, a, a].join(',') + ')';
      c.beginPath();
      c.ellipse(
        rand() * W,
        rand() * W,
        1 + rand() * 3,
        3 + rand() * 9,
        rand() * Math.PI,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
  if (k === 10 || k === 13) for (let i = 0; i < W; i++) fill(148 + rand() * 106, i, 0, 1, W);

  if (k === 15 || k === 16) {
    const h = k === 15 ? 16 : 32,
      w = 64;
    fill(k === 15 ? 115 : 253);
    for (let j = 0; j < W; j += h)
      for (let i = k === 16 && (j / h) % 2 ? -w / 2 : 0; i < W; i += w) {
        fill(199 + rand() * 46, i + 2, j + 2, w - 2, h - 2);
        fill(245, i + 2, j + 2, w - 2, 1);
      }
  }
  if (k === 17) fill(199);
  if (k === 19) fill(247);
  if (k === 16) {
    c.fillStyle = '#ded1bd';
    for (let j = 0; j < W; j += 32) {
      c.fillRect(0, j, W, 2);
      for (let i = (j / 32) % 2 ? 32 : 0; i < W; i += 64) c.fillRect(i, j, 2, 32);
    }
  }
  const t = c.getImageData(0, 0, W, W);
  for (let j = 0; j < W; j++)
    for (let i = 0; i < W; i++) {
      let at = (j * W + i) * 4,
        d = rand() - 0.5;
      let v =
        t.data[at] +
        (k === 17 ? 112 : k === 19 ? 3 : k === 18 ? 19 : k === 11 ? 102 : k === 0 ? 42 : 25) * d +
        5 * Math.sin(i * 0.062 + Math.cos(j * 0.061)) +
        5 * Math.sin(j * 0.025 + i * 0.012);
      t.data[at] = t.data[at + 1] = t.data[at + 2] = v;
    }
  c.putImageData(t, 0, 0);
  tiles.push(page.toBuffer('image/png'));
}
export function textureUV(k, x, y, z, nx, ny, nz, u) {
  let horizontal = Math.abs(ny) > 0.65;
  let d = [3, 8, 8, 1, 4.8, 7.8, 3, 2.56, 2.56, 2, 2, 4, 5, 2, 3, 1.76, 1.68, 1.22, 3, 10][k];
  return [
    k === 6 ? u : (Math.abs(nx) > 0.7 ? z : x) / d,
    (horizontal ? z : -y) / (k === 6 ? 1.42 : k === 15 ? 1.52 : d),
  ];
}
export function pack(buffer, path) {
  const b = Buffer.from(buffer),
    len = b.readUInt32LE(12),
    g = JSON.parse(b.subarray(20, 20 + len)),
    parts = [b.subarray(len + 28)];
  let offset = parts[0].length;
  g.images = [];
  g.textures = [];
  g.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }];
  for (const [i, png] of tiles.entries()) {
    const index = g.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: png.length }) - 1;
    g.images.push({ bufferView: index, mimeType: 'image/png', name: 'surface_' + i });
    g.textures.push({ source: i, sampler: 0 });
    const pad = Buffer.alloc((4 - (png.length % 4)) % 4);
    parts.push(png, pad);
    offset += png.length + pad.length;
  }
  for (const m of g.materials) {
    let k = types[m.name] ?? 0,
      p = m.pbrMetallicRoughness;
    p.baseColorTexture = { index: k };
    p.roughnessFactor = [1, 2, 5].includes(k) ? 0.19 : k === 13 ? 0.31 : k === 7 ? 0.47 : 0.82;

    if (k === 19) {
      m.alphaMode = 'BLEND';
      p.baseColorFactor[3] = { pane: 0.42, clear: 0.23, frost: 0.8 }[m.name];
      p.roughnessFactor = 0.13;
    }
    if (k === 13) p.metallicFactor = 0.72;
  }
  g.buffers[0].byteLength = offset;
  let j = Buffer.from(JSON.stringify(g));
  j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]);
  let hdr = Buffer.from(b.subarray(0, 20));
  hdr.writeUInt32LE(28 + j.length + offset, 8);
  hdr.writeUInt32LE(j.length, 12);
  const bh = Buffer.from(b.subarray(20 + len, 28 + len));
  bh.writeUInt32LE(offset, 0);
  fs.writeFileSync(path + 'Yagami.glb', Buffer.concat([hdr, j, bh, ...parts]));
}
