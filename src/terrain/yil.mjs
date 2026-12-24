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
    front('wood', x, 1.15, -4.6, 0.04, 2.3, 0.62);
    front('timber', x, 0.83, -2.4, 1.75, 0.09, 0.78);
    for (let a of [-0.65, 0.65]) front('ink', x + a, 0.46, -2.4, 0.055, 0.74, 0.56);
  }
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
