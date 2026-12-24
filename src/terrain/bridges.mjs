// XZ endpoints inside the corresponding facades. Y is the estimated deck in model metres.
export const links = [
  ['23', '24', -19.3, -36, -11, -36, 8.6, 5.2],
  ['24', '25', 38, -36, 46.6, -36, 8.6, 5.2],
  ['25', '26', 105.8, -35.6, 113.7, -35.6, 8.6, 3],
  ['24', '34', 30, -43.7, 30, -56.9, 8.9, 3.1],
  ['14', '24', 35.6, -14.3, 35.6, -28.6, 9.2, 3.25],
  ['16A', '26', 115.6, -9.8, 115.6, -28.6, 5.2, 4.4],
  ['15', '16A', 84.8, -1.2, 95.6, -1.2, 4.2, 3.8],
];
export function connect({ begin, finish, box }) {
  for (const [a, b, x, z, X, Z, y, w] of links) {
    const horizontal = X !== x;
    const len = Math.hypot(X - x, Z - z);
    begin('Bridge_' + a + '_' + b, a + '棟 ↔ ' + b + '棟', 0, 0);
    function beam(key, along, up, across, length, height, width) {
      box(
        key,
        (x + X) / 2 + (horizontal ? along : across),
        y + up,
        (z + Z) / 2 + (horizontal ? across : along),
        horizontal ? length : width,
        height,
        horizontal ? width : length,
      );
    }
    beam('slate', 0, -0.26, 0, len, 0.52, w);
    beam('white', 0, 3, 0, len, 0.3, w + 0.28);
    for (const sign of [-1, 1]) {
      const off = sign * (w / 2 - 0.09);
      beam('stone', 0, 0.43, off, len, 0.86, 0.18);
      beam('glass', 0, 1.85, off, len, 2, 0.12);
      const count = Math.ceil(len / 1.65);
      for (let j = 0; j <= count; j++) beam('white', len * (j / count - 0.5), 1.85, off, 0.1, 2, 0.19);
      beam('metal', 0, 1.23, off, len, 0.09, 0.2);
    }
    finish();
  }
}
