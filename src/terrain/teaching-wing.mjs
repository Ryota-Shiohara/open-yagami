// 12棟. The order of classroom bays and the two stairs follow the IPSJ venue guide.
// https://www.ipsj.or.jp/event/taikai/78/9faeag0000002tqp-att/a1452647555403.pdf#page=2
// Bay widths, finishes, openings and furnishings are estimates. Only one teaching
// room is furnished, with the other rooms modelled up to the corridor wall.
export function teachingWing({ box, rod }, x, z, w, d, h) {
  const left = x - w / 2, right = x + w / 2, front = z + d / 2;
  const hall = z - 1.22, north = hall - 1.64, south = hall + 1.64;
  const pitch = w / 14, stair = 3.9, ground = 0.32, step = h / 2;
  const bay = i => left + i * pitch;

  function solid(l, r, back, face, bottom = 0, top = h) {
    box('stone', (l + r) / 2, (bottom + top) / 2, (back + face) / 2, r - l, top - bottom, face - back);
  }
  solid(left, right, z - d / 2, north);
  solid(left + stair, bay(9), south, front);
  solid(bay(12), right - stair, south, front);
  solid(bay(9), bay(12), south, front, step);
  solid(bay(9), bay(12), south, south + 0.17, 0, step);
  box('porcelain', x, ground / 2, (north + front) / 2, w, ground, front - north);

  for (let floor = 0; floor < 2; floor++) {
    const y = ground + floor * step;
    if (floor) box('porcelain', x, y - 0.16, hall, w, 0.32, south - north);
    box('white', x, y + 3.23, hall, w, 0.16, south - north);
    for (let j = 0; j < 23; j++)
      box('lamp', left + (j + 0.5) * w / 23, y + 3.12, hall, 1.92, 0.06, 0.32);

    // Sliding panels, transoms and projecting room plates. The two narrower
    // second-floor bays represent 202D and 202E.
    function row(start, end, weights, side) {
      const unit = (end - start) / weights.reduce((a, b) => a + b);
      const Z = side < 0 ? north : south;
      const center = (start + end) / 2;
      box('metal', center, y + 0.08, Z, end - start, 0.16, 0.09);
      box('mirror', center, y + 2.68, Z, end - start, 0.56, 0.08);
      for (const weight of weights) {
        const width = unit * weight;
        const doors = width > 7 ? [1.36, width - 1.36] : [width / 2];
        for (const offset of doors) {
          const X = start + offset;
          box('slate', X, y + 1.19, Z - side * 0.06, 1.51, 2.38, 0.08);
          box('panel', X, y + 1.14, Z - side * 0.11, 1.32, 2.28, 0.07);
          box('glass', X, y + 1.6, Z - side * 0.16, 0.98, 0.77, 0.045);
          box('ink', X + 0.49, y + 1, Z - side * 0.18, 0.06, 0.29, 0.05);
        }
        box('metal', start, y + 2.68, Z, 0.08, 0.62, 0.13);
        box('navy', start + 0.31, y + 2.35, Z - side * 0.29, 0.075, 0.33, 0.58);
        box(side > 0 ? 'orange' : 'aqua', start + 0.31, y + 2.47, Z - side * 0.29, 0.09, 0.06, 0.59);
        start += width;
      }
    }
    row(left + 5, right, floor ? [1, 1, 1, 0.5, 0.5, 1, 1, 1, 1, 1] : [1, 1, 1, 1, 1, 1], -1);
    row(bay(floor ? 6 : 3), bay(12), floor ? [1, 1] : [1, 1, 1], 1);
    box('slate', bay(1.7), y + 1.62, south - 0.05, 5.93, 1.42, 0.12);
    for (let j = 0; j < 7; j++) {
      const X = bay(1.7) + (j - 3) * 0.8;
      box(j % 3 ? 'white' : 'aqua', X, y + 1.62, south - 0.13, 0.65, 0.88, 0.05);
      box(j % 2 ? 'timber' : 'glass', X, y + 1.84, south - 0.16, 0.48, 0.14, 0.02);
    }
  }

  for (const side of [-1, 1]) {
    const end = x + side * w / 2, X = end - side * 0.55;
    const wide = south - north;
    box('clear', X, ground + 1.22, hall, 0.05, 2.44, wide);
    box('navy', X, ground + 2.8, hall, 0.28, 0.72, wide);
    // Simple raised "12" on both lintels, facing outwards.
    const number = (u, v, a, b) =>
      box('white', X + side * 0.16, ground + 2.8 + v, hall - side * u, 0.055, b, a);
    number(-0.19, 0, 0.065, 0.44);
    for (const v of [-0.19, 0, 0.19]) number(0.105, v, 0.26, 0.06);
    number(0.205, 0.09, 0.06, 0.19);
    number(0.005, -0.09, 0.06, 0.19);
    for (const dz of [-0.16, 0.16])
      box('silver', X + side * 0.09, ground + 1.05, hall + dz, 0.08, 0.57, 0.06);
    box('silver', X, ground + 3.2, hall, 1.42, 0.11, wide + 0.52);
    box('pane', X, ground + step + 1.5, hall, 0.05, 2.98, wide);
    box('stone', X, ground + step + 0.41, hall, 0.24, 0.82, wide);
    for (const off of [-1.6, -0.97, 0, 0.97, 1.6])
      box('metal', X, h / 2, hall + off, 0.13, h, 0.07);
    box('stone', X, ground + step - 0.42, hall, 0.23, 0.84, wide);
    box('white', X, h - 0.32, hall, 0.24, 0.64, wide);

    // Return flights in the two end bays. Leave the upper slab open here.
    const mid = end - side * stair / 2;
    solid(mid - stair / 2, mid + stair / 2, south + 5.5, front);
    box('stone', end - side * 0.1, h / 2, south + 2.75, 0.2, h, 5.5);
    box('stone', mid, ground + step / 2 - 0.1, south + 4.7, stair, 0.2, 1.6);
    for (const s of [-1, 1]) {
      const a = ground + (s > 0 ? 0 : step);
      for (let i = 0; i < 12; i++) {
        const y = a + s * (i + 0.5) * step / 24;
        box('stone', mid + s * 0.86, y, south + (i + 0.5) * 0.325, 1.68, 0.2, 0.325);
      }
      rod('metal', [mid + s * 0.08, a + 0.96, south], [mid + s * 0.08, ground + step / 2 + 0.96, south + 3.9], 0.04);
      for (const t of [0, 0.5, 1])
        box('metal', mid + s * 0.08, a + s * t * step / 2 + 0.48, south + 3.9 * t, 0.06, 0.96, 0.06);
    }
  }

  // Three adjacent existing window bays look into the same classroom.
  const centre = bay(10.5), depth = front - south;
  box('white', centre, ground + 3.2, south + depth / 2, 3 * pitch, 0.14, depth);
  box('dark', bay(12) - 0.08, ground + 1.58, south + depth / 2, 0.16, 1.62, 7);
  box('timber', bay(12) - 1.42, ground + 0.54, south + depth / 2, 0.94, 1.08, 2.2);
  for (let i = 9; i < 12; i++) {
    const X = bay(i + 0.5);
    for (const dz of [2.1, 5.4, 8.7])
      box('lamp', X, ground + 3.09, south + dz, 2.75, 0.075, 0.36);
    box('stone', X, 0.55, front - 0.1, pitch, 1.1, 0.2);
    box('stone', X, 3.45, front - 0.1, pitch, 1, 0.2);
    box('clear', X, 2.02, front, pitch, 1.86, 0.05);
    box('white', X, 2.44, front, pitch, 0.055, 0.14);
    const blind = i === 10 ? 0.22 : 0.48;
    box('stucco', X, 2.95 - blind / 2, front - 0.13, pitch - 0.19, blind, 0.06);
    for (let j = 0; j < 4; j++)
      box('metal', bay(i + j / 4), 2.02, front, j ? 0.06 : 0.19, 1.9, 0.15);
  }
  for (let i = 0; i < 7; i++) {
    const X = bay(9) + 1.85 + i * 2.02;
    for (const dz of [3, 7.9]) {
      box('timber', X, ground + 0.76, south + dz, 0.6, 0.09, 3.35);
      box('panel', X, ground + 0.37, south + dz, 0.12, 0.74, 3.05);
      box('wood', X - 0.6, ground + 0.44, south + dz, 0.43, 0.1, 3.17);
      box('slate', X - 0.76, ground + 0.46, south + dz, 0.09, 0.9, 3.14);
    }
  }
  return { glazedBay: i => i >= 9 && i < 12 };
}
