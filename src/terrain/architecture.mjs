import * as T from 'three';
import { bakery } from './bakery.mjs';

// Extrude a plan in the local XZ plane, preserving the sloping inner edge of the west wing.
export function sosokan({ box, line, add, glass, passage, cy, rod }, h) {
  function slab(key, points, y, depth) {
    const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2);
    add(g, key, 0, y, 0, 1, 1, 1);
  }
  const west = [
    [-40.47, -14.8],
    [-37, -14.7],
    [-37, -15.9],
    [-8.1, -15.9],
    [-8.1, -0.4],
    [-12.2, 19.6],
    [-37.1, 19.5],
    [-37.1, 16.3],
    [-40.1, 16.2],
  ];
  const east = [
    [19.1, -15.8],
    [38.2, -15.7],
    [38.2, -14.7],
    [41.3, -14.8],
    [41.55, 16.3],
    [38.3, 16],
    [38.2, 19],
    [19.1, 18.8],
  ];
  const beam = (key, a, b, width, y, height) => line(key, ...a, ...b, width, y, height);
  function wing(points, lower) {
    if (points === west) {
      // The shop spans the old plinth / gallery split. Cut both profiles
      // back to the same wall and keep the overhang above the glazing.
      const gallery = [...west.slice(0, 4), [-8.1, 1.9], [-11.7, 1.9], [-11.7, 17], [-12.2, 19.6], ...west.slice(6)];
      const recess = (plan, i) => {
        const x = plan[i][0];
        return [...plan.slice(0, i), [x, 2.1], [-20, 2.1], [-20, 15.6], [x, 15.6], ...plan.slice(i)];
      };
      slab('ceramic', lower, 0, 3.16);
      slab('ceramic', recess(lower, 3), 3.16, 1.02);
      slab('ceramic', recess(gallery, 6), 4.18, 1.64);
      slab('ceramic', gallery, 5.82, 3);
      slab('ceramic', points, 8.82, h - 8.82);
    } else {
      slab('ceramic', lower, 0, 4.18);
      slab('ceramic', points, 4.18, h - 4.18);
    }
    slab('roof', points, h, 0.18);
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length];
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz);
      const pos = (t, d) => [a[0] + dx * t + (dz * d) / length, a[1] + dz * t - (dx * d) / length];
      beam('white', a, b, 0.19, h + 0.35, 0.4);
      if (length < 5) continue;

      if (points === west && i === 4) {
        for (let f = 0; f < 5; f++) {
          const y = 9.3 + f * 3.84;
          beam('silver', a, b, 0.09, y, 0.05);
          for (let j = 0; j < 6; j++) {
            const window = (key, d, w, h, dy = 0) =>
              beam(key, pos((j + 0.5 - w) / 6, d), pos((j + 0.5 + w) / 6, d), 0.055, y + 1.9 + dy, h);
            window('silver', 0.035, 0.24, 1.6);
            window('ink', 0.07, 0.226, 1.52);
            window((j + f) % 4 ? 'mirror' : 'slate', 0.102, 0.216, 1.36, -0.055);
          }
        }
        continue;
      }
      const n = Math.round(length / 2.65);
      const overhang = a[1] > 18 && b[1] > 18;
      if (overhang) {
        for (let k = 0; k <= 4; k++) {
          const [x, z] = pos(0.03 + (0.94 * k) / 4, -0.52);
          box('ceramic', x, 2.1, z, 0.7, 4.2, 0.7);
        }
        beam('stone', a, b, 0.39, 4.18, 0.3);
      }
      for (let f = overhang ? 1 : 0; f < 7; f++) {
        const y = (f * h) / 7;
        beam('navy', pos(0.025, 0.02), pos(0.975, 0.02), 0.08, y + 2.15, 2.62);
        for (let j = 0; j < n; j++) {
          const u = (j + 0.09) / n,
            v = (j + 0.91) / n;
          beam(glass(), pos(u, 0.085), pos(v, 0.085), 0.065, y + 2.15, 2.42);
          beam('metal', pos(u, 0.14), pos(v, 0.14), 0.06, y + 2.78, 0.065);
        }
        beam('stone', pos(0.01, 0.1), pos(0.99, 0.1), 0.27, y + 0.85, 0.1);
      }
      for (let j = 0; j <= n; j += 2) {
        const [x, z] = pos(j / n, 0.13);
        box('ceramic', x, (h + 4.18) / 2, z, 0.43, h - 4.18, 0.43);
      }
    }
  }
  wing(west, [
    [-40.47, -14.8],
    [-37, -15.9],
    [-11.5, -15.9],
    [-11.5, 16.3],
    [-40.1, 16.2],
  ]);
  wing(east, [
    [19.1, -15.8],
    [41.3, -14.8],
    [41.55, 16.3],
    [19.1, 16.3],
  ]);

  passage(h);
  // Recessed west lobby and upper gallery.
  bakery({ box, add });
  for (let j = 0; j < 9; j++) {
    let z = 2.85 + 1.5 * j;
    const p = -11.18;
    box('ink', p, 7.45, z, 0.25, 2.65, 1.6);
    box('pane', p + 0.17, 7.45, z, 0.06, 2.65, 1.51);
    box('silver', p + 0.23, 7.45, z - 0.74, 0.08, 2.65, 0.06);
    box('silver', p + 0.23, 7.55, z, 0.08, 0.05, 1.55);
    box('silver', p, 6.06, z, 0.62, 0.83, 1.49);
  }
  for (let i = 0; i < 17; i++) {
    const z = 5.5 - i * 0.29,
      y = 3.21 + i * 0.17;
    box('silver', -8.4, y, z, 1.44, 0.085, 0.31);
    if (i % 4 === 0) cy('metal', -7.71, y + 0.48, z, 0.029, 0.96);
  }
  box('silver', -8.46, 5.85, 0.35, 1.6, 0.18, 1.17);
  box('mirror', -8.06, 7.24, 0.37, 0.1, 2.6, 1.25);
  for (let x of [-9.08, -7.71]) {
    rod('white', [x, 3.1, 5.6], [x, 5.85, 0.8], 0.085);
    rod('metal', [x, 4.17, 5.5], [x, 6.89, 0.86], 0.035);
  }
  for (let [x, z] of [
    [-10.95, 7.4],
    [3.68, 4.9],
  ]) {
    cy('clear', x, 4.35, z, 1.1, 2.36);
    cy('silver', x, 3.18, z, 1.12, 0.045);
    cy('metal', x, 4.36, z, 0.055, 2.4);
    for (let a of [0.3, 1.87]) {
      const dx = Math.cos(a),
        dz = Math.sin(a);
      beam('pane', [x - dx, z - dz], [x + dx, z + dz], 0.05, 4.36, 2.35);
      beam('silver', [x - dx, z - dz], [x + dx, z + dz], 0.065, 3.29, 0.14);
    }
    cy('metal', x, 5.63, z, 1.14, 0.28);
    for (let i = 0; i < 12; i++)
      cy(
        'silver',
        x + 1.1 * Math.cos((i * Math.PI) / 6),
        4.35,
        z + 1.1 * Math.sin((i * Math.PI) / 6),
        0.035,
        2.36,
      );
  }
  // Faceted curtain wall fitted to the two curved PLATEAU arcs. The short east edge joins the wing.
  const ring = [
    [2.45, -0.5],
    [2.5, -5],
    [3.4, -10],
    [5.4, -14.1],
    [7.2, -16.2],
    [9.7, -17.6],
    [12, -18.03],
    [14.2, -17.6],
    [16.4, -16.2],
    [18.2, -14.5],
    [19.2, -14.5],
    [19.1, 8.6],
    [18.3, 8.5],
    [16.3, 10.5],
    [14.5, 11.7],
    [12.2, 12.2],
    [10.9, 12.1],
    [8.4, 11.1],
    [6.4, 9.4],
    [4.5, 6.5],
    [3.3, 3.8],
    [2.8, 1.5],
  ];

  slab('ceramic', ring, 0, 3.13);
  slab('porcelain', ring, 3.13, 0.03);
  // Keep the centre of the oval open from 1F through 6F. The gallery
  // profile and railings are estimates, fitted inside the existing ring.
  // https://www.keio.ac.jp/ja/about/public-relations/mita-hyoron/new-encyclopedia/201611-1/
  box('ceramic', 17.5, 18.4, -3, 3, 23.2, 18);
  const edge = [[14.2, -12], [13, -9], [12.4, -5], [12.4, -1], [13, 3], [14.2, 6]];
  for (let y = 6.8; y < 26.8; y += 4) {
    slab('silver', [...edge, [19, 6], [19, -12]], y - 0.16, 0.32);
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1], b = edge[i];
      beam('pane', a, b, 0.06, y + 0.68, 1.04);
      beam('metal', a, b, 0.1, y + 1.2, 0.08);
      beam('lamp', a, b, 0.07, y - 0.16, 0.045);
    }
    for (const [x, z] of edge) box('metal', x, y + 0.68, z, 0.07, 1.04, 0.07);
    for (const z of [-12, 6]) {
      box('pane', 15.1, y + 0.68, z, 1.8, 1.04, 0.06);
      box('metal', 15.1, y + 1.2, z, 1.8, 0.08, 0.1);
    }
    for (const z of [-8.2, 2.2]) {
      box('slate', 15.93, y + 1.36, z, 0.16, 2.4, 2.92);
      for (const offset of [-0.7, 0.7])
        box('mirror', 15.82, y + 1.32, z + offset, 0.08, 2.19, 1.33);
    }
  }
  slab('silver', ring, 26.64, 0.32);
  mediaCentre(box);
  const inside = ([x, z], t) => [11 + (x - 11) * t, -3 + (z + 3) * t];
  for (let i = 0; i < ring.length; i++) {
    const a = inside(ring[i], 0.91),
      b = inside(ring[(i + 1) % ring.length], 0.91);
    cy('white', a[0], 16.58, a[1], 0.135, 26.84);
    for (let y of [10, 19, 26]) {
      for (let d of [0, 0.38]) beam('silver', a, b, 0.12, y + d, 0.11);
      rod('silver', [a[0], y, a[1]], [b[0], y + 0.38, b[1]], 0.04);
    }
  }
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.45);
    const point = (t) => a.map((v, k) => v + ((b[k] - v) * t) / n);
    for (let j = 0; j < n; j++) {
      const u = point(j),
        v = point(j + 1);

      // Preserve the frosted rhythm above eye level. Leave the revolving
      // door unobstructed where it crosses the faceted glass envelope.
      const door = Math.hypot((u[0] + v[0]) / 2 - 3.68, (u[1] + v[1]) / 2 - 4.9) < 1.1;
      if (!door) beam('clear', u, v, 0.055, 4.56, 2.8);
      beam((i + j) % 3 === 0 ? 'frost' : 'clear', u, v, 0.055, 6.36, 0.8);
      beam('pane', u, v, 0.055, 17.68, 21.84);
      beam('frost', u, v, 0.065, 29.3, 1.4);
      for (let k = 0; k <= 13; k++) beam('slate', u, v, 0.08, 6.76 + 1.68 * k, 0.034);
      box('slate', u[0], 16.58, u[1], 0.043, 26.84, 0.043);
      if (Math.hypot(u[0] - 3.68, u[1] - 4.9) > 1.1)
        box('silver', u[0], 4.96, u[1], 0.1, 3.6, 0.1);
    }
  }
  slab('white', ring, 30, 0.38);
  const inset = (t) => ring.map(([x, z]) => [11 + (x - 11) * t, -3 + (z + 3) * t]);
  slab('roof', inset(0.96), 30.38, 0.28);
  slab('metal', inset(0.76), 30.66, 0.16);
  slab('sky', inset(0.72), 30.82, 0.12);
}

// Interpret the Sosokan 1F library guide in the visible part of the oval.
// Journals, circulation and seats are brought closer to the glass for scale.
// https://www.lib.keio.ac.jp/scitech/floormaps/rikomap.pdf
function mediaCentre(box) {
  const place = (k, x, y, z, ...size) => box(k, x, 3.16 + y, z, ...size);
  place('stucco', 18.58, 1.75, -3, 0.23, 3.5, 17.8);
  place('slate', 18.36, 1.43, -5.4, 0.23, 2.86, 4.44);
  for (const z of [-7, -5.94, -4.86, -3.8]) {
    place('mirror', 18.21, 1.29, z, 0.09, 2.48, 1);
    place('white', 18.14, 1.24, z, 0.06, 0.09, 1);
  }
  for (const z of [-9.5, -5.4, -1.3, 2.8]) place('lamp', 15.4, 3.43, z, 1.73, 0.08, 0.23);
  for (const z of [-6.9, -5.4, -3.9]) {
    place('panel', 12.7, 0.47, z, 1.14, 0.94, 0.16);
    place('slate', 12.7, 0.96, z, 1.25, 0.09, 0.19);
    place('jade', 12.15, 1.02, z, 0.09, 0.03, 0.13);
  }
  // The entry lanes run between the journal display and the counter.
  place('timber', 14.46, 0.51, -0.91, 1.32, 1.02, 4.69);
  place('white', 14.46, 1.06, -0.91, 1.53, 0.09, 4.91);
  for (const z of [-2.25, 0.39]) {
    place('ink', 14.36, 1.44, z, 0.1, 0.44, 0.72);
    place('metal', 14.36, 1.17, z, 0.17, 0.18, 0.15);
  }
  for (let i = 0; i < 15; i++) place('timber', 18.39, 1.72, -3.25 + i * 0.36, 0.16, 3.44, 0.15);
  place('wood', 14.75, 1.06, -9.6, 0.31, 2.12, 4.46);
  for (let row = 0; row < 3; row++) {
    const y = 0.32 + row * 0.61;
    place('timber', 14.44, y, -9.6, 0.51, 0.065, 4.46);
    for (let j = 0; j < 8; j++)
      place(['navy', 'white', 'red', 'sky'][(j + row) % 4], 14.51, y + 0.28, -11.49 + 0.54 * j, 0.09, 0.5, 0.4);
  }
  for (const x of [8.5, 12.5]) {
    place('timber', x, 0.74, 5.37, 1.17, 0.09, 3.3);
    for (const sign of [-1, 1]) {
      place('metal', x, 0.35, 5.37 + sign * 1.38, 1, 0.7, 0.09);
      for (const z of [4.36, 5.37, 6.38]) {
        place('slate', x + sign * 0.94, 0.21, z, 0.12, 0.42, 0.39);
        place('navy', x + sign * 0.94, 0.46, z, 0.49, 0.09, 0.53);
        place('navy', x + sign * 1.15, 0.69, z, 0.07, 0.45, 0.53);
      }
    }
  }
}

export function lectureHall({ box, roof, glass, cy }, m) {
  const { x, z, width: w, depth: d, height: h } = m;
  const face = x + w / 2,
    entry = -17,
    step = h / 4,
    F = 2 * step;
  // The inner road meets the third slab counting up from the valley.
  for (let f = 0; f < 4; f++) {
    const y = f * step;
    // Keep the two basement storeys solid. Above the road, cut back the first
    // four bays to make room for the double-height lobby and its gallery.
    const bays = d / 3;
    if (f < 3) box('stone', x, y - 0.1, z, w, 0.2, d);
    if (f < 2) box('stone', x - 2, y + step / 2, z, w - 4, step, d);
    else {
      box('stone', x - 2, y + step / 2, z + bays / 2, w - 4, step, d - bays);
      box('stone', x - 7, y + step / 2, z - d / 2 + bays / 2, w - 14, step, bays);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const u = x - w / 2 + ((j + 0.5) * w) / 6;
        box(glass(), u, y + 2.13, z + (side * d) / 2, w / 6 - 0.3, 2.3, 0.14);
      }
      box('white', x, y + 0.75, z + (side * d) / 2, w, 0.48, 0.4);
      box('stone', x, y + step / 2, z + side * (d / 2 - 0.09), w, step, 0.14);
      for (let j = 0; j < 12; j++) {
        const v = z - d / 2 + ((j + 0.5) * d) / 12;
        if (side === 1 && f >= 2 && j < 4) continue;
        box('stone', x + side * (w / 2 - 0.12), y + step / 2, v, 0.24, step, d / 12);
        box(glass(), x + side * (w / 2 + 0.07), y + 2.13, v, 0.14, 2.26, d / 12 - 0.27);
        box('white', x + side * (w / 2 + 0.13), y + 0.74, v, 0.35, 0.34, d / 12);
      }
    }
  }
  roof(x, z, w, d, h);

  const wall = (key, dx, dy, dz, ...size) => box(key, face + dx, F + dy, entry + dz, ...size);
  const H = h - F;
  wall('paving', 0.02, -0.089, 0, 8, 0.18, 12.44);
  wall('stucco', -1.99, H / 2, -4.6, 4, H, 3.2);
  wall('stucco', -1.99, H / 2, 4.1, 4, H, 2.2);
  foyer(wall, step);
  const { recess } = m.entrance;
  const portal = (key, dx, ...args) => wall(key, dx - recess, ...args);
  wall('silver',-recess+.32,.004,0,.46,.005,4.64);
  for(const side of [-1,1])wall('panel',-recess/2,.065,side*2.984,recess,.13,.032);
  portal('pane', -0.1, (H + 2.85) / 2, 0, 0.04, H - 2.85, 6);
  for (let i = -2.5; i <= 2.5; i++) portal('sash', 0, (H + 2.85) / 2, i * 1.2, 0.13, H - 2.85, 0.08);
  for (let i = 0; i <= 4; i++) portal('sash', 0, 2.85 + ((H - 2.85) * i) / 4, 0, 0.14, 0.075, 6);
  portal('sash', 0.015, 2.55, 0, 0.25, 0.55, 4.85);
  portal('white', 0.16, 2.68, 0, 0.02, 0.1, 0.31);
  for (let z of [-0.03, 0.03]) portal('ink', 0.177, 2.68, z, 0.01, 0.07, 0.012);
  portal('clear', -0.06, 1.15, 0, 0.04, 2.3, 4.6);
  for (let i = -2.5; i <= 2.5; i++) portal('sash', 0.04, 1.15, i * 0.92, 0.14, 2.3, 0.065);
  for (let side of [-1, 1]) {
    portal('sash', 0.04, 1.42, side * 2.4, 0.24, 2.84, 0.22);
    portal('sash', 0, 1.42, side * 3, 0.14, 2.84, 0.08);
    portal('clear', -0.055, 1.42, side * 2.75, 0.04, 2.84, 0.5);
  }
  portal('sash', 0, 0.05, 0, 0.16, 0.09, 6);
  // Fixtures on the left return wall face across the recessed doorway.
  wall('sash', -1.45, 1.65, 2.96, .43, 1, .07);
  for(let i=0;i<4;i++)wall('silver',-1.45,1.33+i*.21,2.918,.17,.14,.02);
  for(let dx of [-1.58,-1.32])cy('ink',face+dx,F+3.61,entry+2.9,.095,.34);
  wall('lantern', -1, H / 2, 5.79, 0.1, H, 1.17);
  wall('clear', 0, H / 2, 5.79, 0.05, H, 1.17);
  for (let i = 0; i <= 8; i++) wall('sash', 0.03, (H * i) / 8, 5.79, 0.12, 0.07, 1.2);
  for (let z of [5.2, 6.37]) wall('sash', 0.03, H / 2, z, 0.12, H, 0.065);
  for (let i = 0; i < 10; i++) wall('wood', -0.51, 0.1 + i * 0.18, 5.29 + i * 0.11, 0.94, 0.07, 0.12);
}

// 11-31 / 11-41 share the lobby. The void follows the IPSJ 2016 venue guide
// https://www.ipsj.or.jp/event/taikai/78/9faeag0000002tqp-att/a1452647555403.pdf#page=1
// Depths, stair flights, furniture and lighting are illustrative, in metres
// relative to the road-level entrance. Leave a clear line through the doors.
function foyer(wall, step) {
  wall('porcelain', -9, 0, 0.05, 10.04, 0.04, 12.4);
  wall('white', -9, 2 * step - 0.14, 0.05, 10, 0.08, 12.4);
  wall('stone', -11.75, step - 0.15, 0.05, 4.5, 0.3, 12.4);
  wall('timber', -9.48, step - 0.16, -1.58, 0.09, 0.36, 9.14);
  wall('pane', -9.55, step + 0.51, -1.58, 0.045, 1.02, 9.14);
  wall('metal', -9.55, step + 1.04, -1.58, 0.09, 0.07, 9.14);
  for (let i = 0; i <= 8; i++)
    wall('silver', -9.53, step + 0.52, 2.98 - i * 1.14, 0.07, 1.05, 0.05);

  // Half landing and return flight on the lecture-room side.
  wall('stone', -4.85, step / 2 - 0.09, 4.65, 1.7, 0.18, 3.1);
  for (let i = 0; i < 12; i++) {
    const x = -9.5 + ((i + 0.5) * 3.8) / 12;
    const rise = step / 24;
    wall('stone', x, (i + 0.5) * rise, 5.42, 3.8 / 12, rise, 1.53);
    wall('stone', x, step - (i + 0.5) * rise, 3.87, 3.8 / 12, rise, 1.53);
    wall('wood', x, step - i * rise, 3.87, 3.8 / 12, 0.03, 1.53);
  }
  for (const sign of [-1, 1]) {
    const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), sign * Math.atan2(step / 2, 3.8));
    const y = step * (0.5 - sign * 0.25);
    const length = Math.hypot(3.8, step / 2);
    const z = sign > 0 ? 4.7 : 3.13;
    wall('stone', -7.6, y - 0.13, z + 0.72, length, 0.2, 1.53, turn);
    wall('metal', -7.6, y + 1, z, length, 0.07, 0.08, turn);
    wall('pane', -7.6, y + 0.46, z, length, 0.93, 0.04, turn);
  }
  wall('pane', -4.85, step / 2 + 0.5, 3.13, 1.7, 1, 0.04);
  wall('metal', -4.85, step / 2 + 1, 3.13, 1.7, 0.07, 0.08);
  for (const floor of [0, step]) {
    wall('slate', -13.9, floor + 1.24, 0.7, 0.24, 2.48, 1.98);
    for (const side of [-1, 1])
      wall('silver', -13.76, floor + 1.15, 0.7 + side * 0.43, 0.07, 2.3, 0.84);
    wall('lantern', -13.76, floor + 2.68, 0.7, 0.08, 0.14, 0.38);
    wall('wood', -11.45, floor + 1.17, 6.28, 2.18, 2.34, 0.14);
    for (const x of [-12, -10.9]) wall('mirror', x, floor + 1.55, 6.19, 0.57, 0.88, 0.06);
    for (const z of [-3.5, 0, 3.5])
      wall('lamp', -11.7, floor + step - 0.32, z, 2.65, 0.055, 0.29);
  }
  // Notice board, waiting bench and suspended lights in the open bay.
  wall('navy', -8.2, 1.72, -6.01, 6.28, 1.53, 0.16);
  for (let i = 0; i < 8; i++) {
    const x = -10.8 + i * 0.74;
    wall(i % 3 ? 'white' : 'aqua', x, 1.8, -5.91, 0.56, 0.84, 0.05);
    wall(i % 2 ? 'glass' : 'timber', x, 2.06, -5.88, 0.46, 0.09, 0.02);
    wall('silver', x, 1.78, -5.88, 0.46, 0.26, 0.02);
  }
  wall('timber', -8.2, 0.48, -5.38, 6, 0.12, 0.62);
  for (const x of [-10.8, -8.2, -5.6]) wall('slate', x, 0.22, -5.38, 0.14, 0.44, 0.5);
  for (const z of [-3.5, -0.6, 2.3]) {
    wall('metal', -7, 2 * step - 1.51, z, 0.04, 2.74, 0.04);
    wall('lamp', -7, 2 * step - 2.93, z, 0.65, 0.14, 0.65);
  }
}
