// The university map directs visitors to 23 and 25 via 24 on 1F.
// https://www.keio.ac.jp/ja/about/campus/yagami/map/
// Opposing entrance bays under the existing bridges. Canopies, door
// spacing and number plates are illustrative; the doors are static.
export function researchEntrance(box, id, x, z, w, d) {
  const side = id === '23' ? 1 : -1;
  const face = x + side * w / 2;
  // Face the central aisle, with u increasing to the visitor's right.
  const entry = (k, u, y, out, width, height, depth) =>
    box(k, face + side * out, y, -36.1 - side * u, depth, height, width);
  const front = (k, u, y, out, width, height, depth) =>
    box(k, x + side * (w / 2 - 4.5) + u, y, z + d / 2 + out, width, height, depth);

  entry('stone', 0, 0.14, 1.32, 6.18, 0.31, 2.66);
  entry('stone', 0, 0.1, 2.91, 6.18, 0.21, 0.53);
  entry('slate', 0, 1.92, 0.46, 5.86, 3.34, 0.35);
  entry('mirror', 0, 1.65, 0.71, 5.28, 2.7, 0.16);
  for (const u of [-2.64, -1.32, 0, 1.32, 2.64])
    entry('metal', u, 1.65, 0.86, 0.085, 2.7, 0.16);
  for (const y of [0.4, 1.32, 2.69])
    entry('silver', 0, y, 0.84, 5.31, 0.092, 0.13);
  for (const s of [-1, 1]) {
    entry('ink', s * 0.14, 1.44, 0.98, 0.055, 0.56, 0.08);
    entry('white', s * 2.84, 1.98, 0.68, 0.34, 3.37, 1.19);
  }
  entry('navy', 0, 3.2, 0.91, 5.46, 0.76, 0.22);
  entry('white', 0, 3.78, 1.39, 6.49, 0.24, 2.98);
  entry('metal', 0, 3.68, 2.86, 6.5, 0.11, 0.13);
  entry('lamp', 0, 3.62, 2.25, 3.77, 0.065, 0.22);
  front('navy', 0, 3.66, 0.61, 2.32, 1.29, 0.23);

  // Geometry-only digits can be read both under the bridge and from
  // the main avenue. Each sign faces outwards, including the mirrored bay.
  function number(draw, y, out, scale) {
    function segment(u, v, a, b) {
      draw('white', u * scale, y + v * scale, out, a * scale, b * scale, 0.046);
    }
    for (const [u, digit] of [[-0.19, '2'], [0.19, id[1]]]) {
      for (const v of [-0.222, 0, 0.222]) segment(u, v, 0.28, 0.054);
      segment(u + (digit === '5' ? -0.114 : 0.114), 0.11, 0.052, 0.22);
      segment(u + (digit === '2' ? -0.114 : 0.114), -0.11, 0.052, 0.22);
    }
  }
  number(entry, 3.2, 1.045, 1);
  number(front, 3.66, 0.75, 1.76);
}
