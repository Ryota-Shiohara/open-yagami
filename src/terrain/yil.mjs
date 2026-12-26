import * as T from 'three';
export function yil({ box, cy, add, rod }) {
  const front = (k, x, y, z, w, h, d) => box(k, x, y, z - 53, w, h, d);
  front('ink', 141, 6.15, -2.5, 49, 4.9, 5);
  front('panel', 141, 8.6, -2.5, 49.2, 0.1, 5.15);
  front('panel', 141, 0.03, -2.5, 49, 0.16, 5);
  front('timber', 141, 1.91, -4.92, 49, 3.65, 0.12);
  front('lantern', 141, 2.62, -4.8, 48, 0.18, 0.06);
  front('clear', 141, 1.68, 0, 49, 3.18, 0.04);
  front('ink', 141, 3.5, 0, 49, 0.5, 0.09);
  for (let i = 0; i <= 32; i++) front('ink', 116.5 + (49 * i) / 32, 1.92, 0.04, 0.064, 3.64, 0.09);
  for (let j = 0; j < 6; j++) front('slate', 141, 3.31 + j * 0.073, 0.055, 49, 0.018, 0.035);
  for (let i = 0; i < 20; i++) {
    const x = 117.725 + 2.45 * i;
    for (let j = 0; j < 5; j++) front('panel', x, 4.19 + j * 0.98, 0.02, 2.435, 0.968, 0.055);
    for (let j = 0; j < 2; j++) {
      const y = 5.32 + 1.61 * j + (Math.floor(i / 2) % 2 ? 0.4 : 0),
        h = j ? 0.45 : 0.68;
      front('ink', x, y, 0.06, 2.45, h, 0.08);
      front(i % 4 ? 'slate' : 'mirror', x, y, 0.106, 2.35, h - 0.105, 0.025);
      if (j && i % 2) {
        front('ink', x + 0.9, y, 0.13, 0.55, h, 0.04);
        for (let n = -2; n <= 2; n++) front('slate', x + 0.9, y + n * 0.067, 0.16, 0.55, 0.021, 0.03);
      }
    }
  }
  groundFurniture(box);
  for (let side of [-1, 1]) {
    const x = 141 + side * 24.5;
    front('panel', x, 6.15, -2.5, 0.11, 4.9, 5);
    front('clear', x, 1.86, -2.5, 0.04, 3.65, 5);
    front('ink', x - side * 1.62, 3.78, -2, 5, 0.095, 6.25);
    for (let j = 0; j < 2; j++) {
      const y = 5.72 + j * 1.61,
        h = j ? 0.45 : 0.68;
      front('ink', x + side * 0.08, y, -2, 0.09, h, 4);
      for (let n = 0; n < 4; n++) front('mirror', x + side * 0.135, y, -0.5 - n, 0.03, h - 0.1, 0.935);
    }
    for (let j = 0; j < 5; j++) front('ink', x, 1.93, -1.21 * j, 0.1, 3.63, 0.065);
    cy('silver', x + side * 0.17, 4.3, -57.38, 0.092, 8.6);
  }
  for (let i = 0; i < 9; i++) {
    const x = 163.9 - i * 2.12,
      y = 2.56 + 0.13 * Math.sin(i * 2);
    cy('ink', x, (y + 3.7) / 2, -53.84, 0.013, 3.7 - y);
    add(new T.SphereGeometry(1, 20, 14), 'lantern', x, y, -53.84, 0.32, 0.32, 0.32);
  }

  const shrub = new T.IcosahedronGeometry(1, 0);
  for (const [start, count] of [
    [118, 44],
    [144, 28],
    [160, 15],
  ]) {
    front('panel', start + 0.14 * count, 0.105, 0.23, count * 0.28, 0.22, 0.46);
    for (let i = 0; i < count; i++) {
      const x = start + 0.28 * i;
      for (let j = 0; j < 5; j++)
        add(
          shrub,
          ['dark', 'leaf', 'moss'][j % 3],
          x + 0.17 * Math.sin(j),
          0.29,
          -52.76 + 0.12 * Math.cos(j),
          0.12,
          0.18 + 0.15 * Math.sin(i + j),
          0.11,
          j,
        );
    }
  }
  for (let x of [162.55, 163.35]) cy('ink', x, 0.79, -52.58, 0.027, 1.58);
  front('ink', 162.95, 1.06, 0.42, 0.8, 0.91, 0.072);
  for (let i = 0; i < 5; i++) front('silver', 162.9, 1.39 - i * 0.13, 0.46, 0.52, 0.016, 0.014);
  for (let j = 0; j <= 20; j++) cy('ink', 117 + j * 1.7, 0.56, -52.56, 0.022, 1.18);
  for (let y of [0.55, 1.15]) rod('ink', [117, y, -52.56], [151, y, -52.56], 0.024);
}

// Through-glass detail only. Fit the estimated 50 x 5.12 m furniture layout
// to the existing shell. u runs east from the west wall, v towards the street.
// box() takes world X/Z but group-relative Y, measured here from the slab top.
function groundFurniture(box) {
  const sx = 49 / 50,
    sz = 5 / 5.12,
    floor = 0.03 + 0.16 / 2;
  const part = (key, u, y, v, w, h, d, yaw = 0) =>
    box(key, 116.5 + u * sx, floor + y, -58 + v * sz, w * sx, h, d * sz, yaw);

  // LIVE HUB. Stagger the bleachers along the frontage, facing west.
  const steps = [7.6, 9.24, 10.88, 12.52, 14.45];
  const seats = ['moss', 'white', 'jade', 'orange', 'timber'];
  part('slate', 5.05, 1.45, 3.53, 0.14, 2.9, 2.97);
  part('ink', 5.15, 1.64, 3.53, 0.09, 1.56, 2.72);
  part('slate', 9.8, 1.24, 0.23, 9.4, 2.48, 0.2);
  for (let i = 0; i < 14; i++)
    part(i % 4 ? 'wood' : 'timber', 9.8, 0.16 + i * 0.167, 0.38, 9.3, 0.063, 0.105);
  for (let i = 0; i < steps.length - 1; i++) {
    const u = steps[i], width = steps[i + 1] - u, h = (i + 1) * 0.113;
    part('wood', u + width / 2, h / 2, 3.36, width, h, 3.14);
    part('lantern', u + width / 2, h - 0.025, 4.94, width - 0.03, 0.024, 0.026);
    for (let j = 0; j < 5; j++) {
      const v = 2.18 + 0.589 * j, key = seats[(3 * i + j) % seats.length];
      part('ink', u + 0.79, h + 0.2, v, 0.09, 0.4, 0.28);
      part(key, u + 0.79, h + 0.435, v, 0.41, 0.07, 0.46);
      part(key, u + 0.98, h + 0.63, v, 0.05, 0.32, 0.46);
    }
  }

  // Follow the same quadratic arc for the cafe counter and both benches.
  function curvedUnit(left, right, base, bulge, height, depth) {
    const count = 12, dx = (right - left) / count;
    const z = (q) => base + bulge * 4 * q * (1 - q);
    for (let i = 0; i < count; i++) {
      const a = z(i / count), b = z((i + 1) / count), u = left + dx * (i + 0.5);
      const angle = -Math.atan2((b - a) * sz, dx * sx);
      const w = Math.hypot(dx, (b - a) * sz / sx) + 0.04;
      part('timber', u, (height - 0.06) / 2, (a + b) / 2, w, height - 0.06, depth, angle);
      part('stucco', u, height - 0.03, (a + b) / 2, w, 0.06, depth + 0.1, angle);
    }
  }

  function table(u, v, h, w) {
    part('ink', u, h / 2, v, 0.09, h, 0.09);
    part('stucco', u, h, v, w, 0.045, w);
  }

  // EAT & LEARN
  part('ink', 20.36, 1.16, 0.32, 6.15, 2.32, 0.39);
  part('wood', 20.36, 0.45, 0.76, 6.15, 0.9, 0.52);
  part('lantern', 20.36, 2.26, 0.55, 6.02, 0.11, 0.1);
  for (const u of [18.66, 19.4, 20.3]) part('metal', u, 1.23, 0.78, 0.6, 0.66, 0.48);
  curvedUnit(17.28, 23.44, 1.992, 0.197, 1.06, 0.47);
  for (let i = 0; i < 6; i++) {
    const u = 17.92 + 0.886 * i;
    part('ink', u, 0.34, 2.82, 0.08, 0.68, 0.2);
    part('slate', u, 0.72, 2.82, 0.38, 0.08, 0.39);
  }

  // ZERO WASTE HUB and SHOWCASE
  part('wood', 26.79, 0.53, 0.6, 5.48, 1.06, 0.68);
  for (let i = 0; i < 7; i++) part('ink', 24.49 + i * 0.76, 0.8, 0.96, 0.49, 0.145, 0.05);
  for (const u of [25.11, 27.37]) table(u, 2.38, 0.72, 0.88);
  for (const y of [0.76, 1.25, 2.05]) part('wood', 32.48, y, 0.72, 4.94, 0.06, 0.82);
  for (const u of [30.05, 32.48, 34.91]) part('metal', u, 1.01, 0.72, 0.06, 2.02, 0.75);
  for (const u of [30.85, 33.31]) part('ink', u, 1.65, 0.95, 1.49, 0.76, 0.07);

  // PICNIC. Leave the existing pendant lights in place.
  curvedUnit(35.68, 41.34, 1.83, 0.85, 0.69, 0.34);
  curvedUnit(42.06, 47.74, 1.83, 1.35, 0.44, 0.34);
  for (const u of [36.3, 37.18, 38.07, 38.96]) table(u, 1.07, 0.96, 0.48);
  for (const [left, right] of [[40.36, 43.3], [46.22, 49.51]]) {
    const w = (right - left) / 4;
    part('slate', (left + right) / 2, 0.99, 0.37, right - left, 1.98, 0.46);
    part('wood', (left + right) / 2, 1.99, 0.4, right - left, 0.04, 0.46);
    for (let i = 0; i < 4; i++) {
      const u = left + (i + 0.5) * w;
      for (const y of [0.57, 1.42]) part('silver', u, y, 0.61, w - 0.03, 0.82, 0.04);
    }
  }
  part('wood', 38.42, 1.05, 4.72, 3.13, 0.05, 0.36);
  for (const u of [36.99, 39.83]) part('ink', u, 0.515, 4.72, 0.06, 1.03, 0.3);
}
