import * as T from 'three';
import { ground, surface, routes, base } from './terrain.mjs';

export function landscape({ add, box, rod, begin, finish }) {
  begin('Ground', '地形・造成面', 0, 0);
  const w = 440,
    d = 224,
    left = -180,
    top = -102;
  const plane = new T.PlaneGeometry(w, d, w, d).rotateX(-Math.PI / 2);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + left + w / 2,
      z = pos.getZ(i) + top + d / 2;
    pos.setXYZ(i, x, ground(x, z), z);
  }
  plane.computeVertexNormals();
  // Use one shared elevation grid; split by surface after computing smooth normals.
  const parts = new Map();
  for (let i = 0; i < plane.index.count; i += 3) {
    const indices = [0, 1, 2].map((k) => plane.index.getX(i + k));
    const x = indices.reduce((s, j) => s + pos.getX(j), 0) / 3,
      z = indices.reduce((s, j) => s + pos.getZ(j), 0) / 3;
    const key = surface(x, z);
    if (!parts.has(key)) parts.set(key, { map: new Map(), p: [], n: [], uv: [], idx: [] });
    const a = parts.get(key);
    for (const j of indices) {
      if (!a.map.has(j)) {
        a.map.set(j, a.map.size);
        a.p.push(...new T.Vector3().fromBufferAttribute(pos, j).toArray());
        a.n.push(...new T.Vector3().fromBufferAttribute(plane.attributes.normal, j).toArray());
        a.uv.push(pos.getX(j), pos.getZ(j));
      }
      a.idx.push(a.map.get(j));
    }
  }
  for (const [key, a] of parts) {
    const mesh = new T.BufferGeometry();
    for (const [name, attr, n] of [
      ['position', a.p, 3],
      ['normal', a.n, 3],
      ['uv', a.uv, 2],
    ])
      mesh.setAttribute(name, new T.Float32BufferAttribute(attr, n));
    mesh.setIndex(a.idx);
    add(mesh, key, 0, 0, 0, 1, 1, 1);
  }
  finish();
  begin('Section', '地形断面', 0, 0);
  function edge(x, z, dx, dz, count) {
    const g = new T.PlaneGeometry(count, 1, count, 1);
    const p = g.attributes.position;
    for (let i = 0; i <= count; i++) {
      const X = x + i * dx,
        Z = z + i * dz;
      p.setXYZ(i, X, ground(X, Z), Z);
      p.setXYZ(i + count + 1, X, -21, Z);
    }
    g.computeVertexNormals();
    add(g, 'slate', 0, 0, 0, 1, 1, 1);
  }
  edge(left, top + d, 1, 0, w);
  edge(left + w, top, -1, 0, w);
  edge(left, top, 0, 1, d);
  edge(left + w, top + d, 0, -1, d);
  box('navy', 40, -21.5, 10, w, 1, d);
  finish();
  begin('Approach', '矢上坂・構内道', 0, 0);
  for (const [name, width, points] of routes) {
    const half = width / 2;
    const norm = points.slice(1).map(([X, Z], i) => {
      const [x, z] = points[i],
        len = Math.hypot(X - x, Z - z);
      return [(z - Z) / len, (X - x) / len];
    });
    // Shared miter at every bend keeps pavement and kerbs joined.
    const sides = points.map((p, i) => {
      const a = norm[Math.max(0, i - 1)],
        b = norm[Math.min(norm.length - 1, i)];
      const d = 1 + a[0] * b[0] + a[1] * b[1];
      return [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
    });
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [X, Z] = points[i];
      const n = Math.ceil(Math.hypot(X - x, Z - z) * 1.6);
      const at = (t, u) => {
        const p = x + (X - x) * t + u * (sides[i - 1][0] * (1 - t) + sides[i][0] * t);
        const q = z + (Z - z) * t + u * (sides[i - 1][1] * (1 - t) + sides[i][1] * t);
        return [p, ground(p, q), q];
      };
      const bands = [
        [-half - 0.23, -half, 'stone'],
        [half, half + 0.23, 'stone'],
      ];
      for (let r = 0; r < width; r++) bands.push([r - half, r + 1 - half, 'slate']);
      for (const [a, b, key] of bands) {
        const strip = new T.PlaneGeometry(1, 1, 1, n);
        for (let j = 0; j <= n; j++)
          for (let k = 0; k < 2; k++) {
            const [u, h, v] = at(j / n, k ? a : b);
            strip.attributes.position.setXYZ(j * 2 + k, u, h + (key === 'stone' ? 0.135 : 0.09), v);
          }
        strip.computeVertexNormals();
        add(strip, key, 0, 0, 0, 1, 1, 1);
      }
      if (name === '矢上坂' && i >= 4 && i < points.length - 2) {
        const count = Math.ceil(n / 4);
        let prev;
        for (let j = 0; j <= count; j++) {
          const [u, y, v] = at(j / count, half);
          const p = [u, y + 0.94, v];
          rod('metal', [u, y - 0.06, v], p, 0.08);
          if (prev) rod('white', prev, p, 0.09);
          prev = p;
        }
      }
    }
  }
  for (const x of [-37, -29, -21, 23, 30]) {
    const y = base['14'];
    box('wood', x, y + 0.49, 21, 3.8, 0.19, 1);
    for (const s of [-1, 1]) box('metal', x + s * 1.42, y + 0.22, 21, 0.21, 0.54, 0.86);
  }
  finish();
}
