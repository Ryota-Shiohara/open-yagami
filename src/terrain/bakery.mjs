import { IcosahedronGeometry } from 'three';

// Yagami Bakery, 14 West, by the stairs. The co-op's shop guide locates the
// bakery on 1F. The fit-out, products, colours and spacing are illustrative.
// https://univcoop.jp/keio/shop/#s04
export function bakery({ box, add }) {
  const floor = 3.19;
  const place = (k, x, y, z, ...size) => box(k, x, floor + y, z, ...size);
  place('porcelain', -15.55, -0.04, 8.85, 8.92, 0.08, 13.5);
  place('white', -15.55, 2.55, 8.85, 8.92, 0.12, 13.5);
  place('wood', -19.91, 1.25, 8.85, 0.18, 2.5, 13.5);

  // Leave a break at the existing revolving door centred on z = 7.4.
  for (const [a, b, n] of [[2.1, 6.3, 3], [8.5, 15.6, 5]]) {
    place('clear', -11.15, 1.24, (a + b) / 2, 0.05, 2.48, b - a);
    place('metal', -11.15, 0.09, (a + b) / 2, 0.13, 0.18, b - a);
    for (let i = 0; i <= n; i++)
      place('ink', -11.15, 1.24, a + i * (b - a) / n, 0.12, 2.48, 0.06);
  }
  for (const z of [2.1, 15.6]) place('ceramic', -11.43, 1.24, z, 0.61, 2.48, 0.12);

  // A stepped display facing the glass. A single low-poly mould makes the
  // three rows of rolls, avoiding labels or any additional texture files.
  const roll = new IcosahedronGeometry(1, 0);
  const shelf = -14.88, middle = 11.75;
  place('timber', shelf, 0.36, middle, 1.13, 0.72, 4.35);
  place('wood', shelf - 0.52, 1.33, middle, 0.13, 1.3, 4.35);
  place('timber', shelf - 0.36, 1.95, middle, 0.48, 0.12, 4.45);
  place('lantern', shelf - 0.23, 1.88, middle, 0.1, 0.04, 4.25);
  for (let row = 0; row < 3; row++) {
    const edge = shelf + 0.56 - row * 0.33, y = 0.73 + row * 0.34;
    place('wood', edge - 0.2, y, middle, 0.42, 0.08, 4.34);
    if (row) place('timber', edge - 0.05, y - 0.17, middle, 0.1, 0.34, 4.29);
    for (let j = 0; j < 4; j++) {
      const z = middle + (j - 1.5) * 1.05;
      place('ink', edge - 0.21, y + 0.057, z, 0.36, 0.035, 0.99);
      place('white', edge + 0.012, y, z, 0.03, 0.105, 0.23);
      for (let i = -1; i <= 1; i++) {
        const tint = ['orange', 'lit', 'timber', 'lemon'][(j + row) % 4];
        add(roll, tint, edge - 0.2, floor + y + 0.168, z + 0.32 * i, 0.17, 0.125, 0.16, i + row);
      }
    }
  }

  // Service counter, menu panels, timber slats and two window tables.
  place('timber', -17.99, 0.48, 8.9, 1, 0.96, 4.6);
  place('white', -17.99, 1, 8.9, 1.17, 0.08, 4.73);
  place('slate', -17.86, 1.24, 7.42, 0.14, 0.4, 0.61);
  for (const z of [7.3, 8.88, 10.46]) {
    place('slate', -19.75, 1.83, z, 0.14, 0.9, 1.45);
    for (let i = 0; i < 3; i++) place('lit', -19.66, 2.07 - i * 0.19, z, 0.05, 0.046, 1.13 - i * 0.18);
  }
  for (let i = 0; i < 13; i++) place('timber', -19.76, 1.21, 11.51 + i * 0.31, 0.15, 2.42, 0.12);
  for (const x of [-13.32, -16.79]) {
    place('timber', x, 0.74, 4.38, 1.12, 0.09, 2.31);
    for (const s of [-1, 1]) {
      place('metal', x, 0.35, 4.38 + s * 0.92, 0.9, 0.7, 0.09);
      place('wood', x + s * 0.86, 0.45, 4.38, 0.42, 0.09, 2.2);
      for (const z of [3.55, 5.21]) place('slate', x + s * 0.86, 0.21, z, 0.34, 0.42, 0.08);
    }
  }
  for (const z of [3.61, 5.13, 10.39, 11.75, 13.11]) {
    place('ink', -13.3, 2.32, z, 0.034, 0.36, 0.034);
    place('lantern', -13.3, 2.09, z, 0.38, 0.19, 0.38);
  }
  for (const z of [4.1, 8.85, 13.6]) place('lamp', -17.15, 2.46, z, 2.46, 0.06, 0.24);
}
