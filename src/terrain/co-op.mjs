import { CylinderGeometry } from 'three';

// Building 16A. The co-op lists the shop on 1F and the cafeteria on 2F.
// https://univcoop.jp/keio/shop/#s04
// Use the model's road and bridge heights. All openings, furniture, colours
// and the straight stair are estimates, not a surveyed access route.
export function coOp({ box, roof, glass, rod, add }, x, z, w, d, h, base) {
  const first = -0.36 - base, second = 4.2 - base, third = h * 0.75;
  const edge = d / 2, door = w / 16;
  const put = (k, u, y, v, ...size) => box(k, x + u, y, z + v, ...size);
  put('stone', 0, first / 2, 0, w, first, d);
  put('porcelain', 0, first - 0.03, 0, w, 0.08, d);
  put('stone', 0, (third + h) / 2, 0, w, h - third, d);
  put('white', 0, third - 0.13, 0, w, 0.26, d);
  roof(x, z, w, d, h);

  // Retain block()'s pane count and sampling order so later buildings
  // keep their original seeded window colours.
  const floors = [0, first, second, third, h];
  for (const s of [-1, 1]) {
    for (const end of [false, true]) {
      const length = end ? d : w, count = Math.round(length / 4.35), pitch = length / count;
      const v = s * ((end ? w : d) / 2 + 0.06);
      const panel = (k, u, y, width, height, depth) => end
        ? put(k, v, y, u, depth, height, width)
        : put(k, u, y, v, width, height, depth);
      for (let i = 0; i < 4; i++) {
        const floor = floors[i], height = floors[i + 1] - floor;
        panel('stone', 0, floor + height - 0.41, length, 0.82, 0.44);
        for (let j = 0; j < count; j++) {
          const u = (j + 0.5) * pitch - length / 2;
          const tint = glass();
          if (i === 1 && s < 0 && !end && j === count / 2) continue;
          panel(i === 1 || i === 2 ? 'clear' : tint, u, floor + (height - 0.82) / 2, pitch, height - 0.82, 0.14);
          panel('metal', u, floor + (height - 0.82) / 2, 0.08, height - 0.82, 0.2);
          panel('silver', u, floor + 1.04, pitch, 0.08, 0.19);
        }
      }
      for (let i = 0; i <= count; i++) panel('stone', i * pitch - length / 2, h / 2, 0.4, h, 0.53);
    }
  }

  // Span the drop from the campus road to the valley-side basement.
  const shop = (k, u, y, v, ...size) => put(k, u, first + y, v, ...size);
  shop('stone', door, -0.15, -edge - 2.06, 4.42, 0.3, 4.16);
  shop('roof', door, 3.41, -edge - 1.78, 4.85, 0.24, 3.64);
  shop('lamp', door, 3.26, -edge - 1.73, 2.44, 0.07, 0.27);
  shop('clear', door, 1.36, -edge, w / 8, 2.72, 0.07);
  shop('navy', door, 3.22, -edge, w / 8, 1.02, 0.3);
  for (const s of [-1, 1]) shop('silver', door + s * 0.15, 1.13, -edge - 0.1, 0.07, 0.7, 0.1);
  for (const off of [-1.92, -1.12, 0, 1.12, 1.92])
    shop('metal', door + off, 1.36, -edge, 0.085, 2.72, 0.18);
  for (const s of [-1, 1]) {
    shop('metal', door + 2.11 * s, 0.98, -edge - 2.12, 0.09, 0.09, 3.96);
    for (let i = 0; i < 4; i++)
      shop('metal', door + 2.11 * s, 0.49, -edge - 0.28 - 1.24 * i, 0.065, 0.98, 0.065);
  }

  // Split the slab around the stairwell. Relative to 1F, the top tread
  // ends flush with the 2F floor, even when the building base changes.
  const rise = second - first;
  function floor(l, r, a, b) {
    put('porcelain', (l + r) / 2, second - 0.16, (a + b) / 2, r - l, 0.32, b - a);
  }
  floor(-w / 2, w / 2, -edge, -7.5);
  floor(-w / 2, w / 2, -4.5, edge);
  floor(-w / 2, -11.6, -7.5, -4.5);
  floor(-2, w / 2, -7.5, -4.5);
  for (let i = 0; i < 24; i++) {
    const y = rise * (i + 1) / 24;
    shop('stone', -2.2 - 0.4 * i, y / 2, -6, 0.4, y, 3);
    shop('metal', -2.03 - 0.4 * i, y, -6, 0.06, 0.024, 3);
  }
  for (const v of [-7.5, -4.5]) {
    rod('metal', [x - 2, first + 1, z + v], [x - 11.6, second + 1, z + v], 0.05);
    for (let j = 0; j <= 6; j++) shop('metal', -2 - 1.6 * j, rise * j / 6 + 0.5, v, 0.07, 1, 0.07);
    put('pane', -6.8, second + 0.54, v, 9.6, 1.08, 0.06);
    put('metal', -6.8, second + 1.09, v, 9.68, 0.08, 0.09);
  }
  put('pane', -2, second + 0.54, -6, 0.06, 1.08, 3);
  put('metal', -2, second + 1.09, -6, 0.08, 0.08, 3);

  // Merchandise is represented by plain blocks without product artwork.
  for (const u of [-13, -9.5, -6, -2.5, 6.2, 9.7, 13.2]) {
    shop('slate', u, 0.82, 2.33, 0.54, 1.64, 6.52);
    for (const v of [-0.94, 2.33, 5.6]) shop('panel', u, 0.86, v, 0.96, 1.72, 0.08);
    for (let i = 0; i < 4; i++) {
      shop('white', u, 0.16 + 0.41 * i, 2.33, 1, 0.07, 6.6);
      for (let j = 0; j < 4; j++)
        shop(['mirror', 'tile', 'brick', 'sky', 'stucco'][(i + j) % 5],
          u, 0.34 + i * 0.41, j * 1.6 - 0.06, 0.85, 0.29, 1.49);
    }
    for (const y of [second - 0.38, third - 0.32])
      for (const v of [-1.85, 4.82]) put('lamp', u, y, v, 0.32, 0.08, 2.9);
  }
  shop('timber', 9.6, 0.55, -5.32, 8.48, 1.1, 1.53);
  shop('white', 9.6, 1.14, -5.32, 8.64, 0.1, 1.7);
  for (const u of [7.3, 11.9]) shop('ink', u, 1.4, -5.48, 0.66, 0.4, 0.17);

  const cafe = (k, u, y, v, ...size) => put(k, u, second + y, v, ...size);
  const bowl = new CylinderGeometry(1, 0.68, 1, 10);
  for (let i = 0; i < 3; i++) {
    const u = 1.96 + i * 4.74;
    cafe('timber', u, 0.53, -5.77, 4.68, 1.06, 1.46);
    cafe('silver', u, 1.1, -5.77, 4.7, 0.09, 1.66);
    cafe(['slate', 'navy', 'timber'][i], u, 2.58, -6.29, 4.51, 0.78, 0.13);
    for (const side of [-1, 1]) cafe('metal', u + side * 1.97, 3.52, -6.29, 0.04, 1.18, 0.04);
    for (let j = -2; j <= 2; j++) {
      const X = u + j * 0.78;
      cafe('lit', X, 2.6, -6.2, 0.52, 0.36, 0.05);
      cafe('slate', X, 1.16, -5.43, 0.61, 0.03, 0.49);
      add(bowl, 'white', x + X, second + 1.25, z - 5.43, 0.21, 0.15, 0.21);
      add(bowl, ['orange', 'timber', 'lemon'][i], x + X, second + 1.33, z - 5.43, 0.18, 0.02, 0.18);
    }
  }
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) * 4.6;
    for (const v of [-0.36, 5.07]) {
      cafe('white', u, 0.76, v, 3.13, 0.09, 1.27);
      for (const s of [-1, 1]) {
        cafe('slate', u + s * 1.33, 0.36, v, 0.12, 0.72, 1.06);
        cafe(i % 2 ? 'timber' : 'blue', u, 0.44, v + s, 2.84, 0.13, 0.47);
        for (const off of [-1.17, 1.17]) cafe('metal', u + off, 0.2, v + s, 0.09, 0.4, 0.42);
      }
    }
  }
}
