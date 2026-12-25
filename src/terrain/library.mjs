// Matsushita Memorial Library (15). The library guide places reading areas
// around the stacks on 1F. Window divisions, shelf counts, furniture and
// elevations are illustrative. https://www.lib.keio.ac.jp/scitech/floormaps/rikomap.pdf
export function library({ box, glass, roof }, x, z, w, d, h) {
  const first = 0.84, second = first + h / 2; // 2F aligns with the existing 16A bridge.
  const place = (k, u, y, v, ...size) => box(k, x + u, y, z + v, ...size);
  place('red', 0, first / 2, 0, w, first, d);
  place('porcelain', 0, first - 0.02, 0, w - 0.2, 0.08, d - 0.2);
  place('white', 0, second - 0.32, 0, w, 0.24, d);
  place('brick', 0, (second + h) / 2 - 0.1, 0, w, h - second + 0.2, d);
  roof(x, z, w, d, h);
  place('red', -8, h + 1, 4, 19, 2, 6);

  // Keep the same bay count and glass() order as the generic building so
  // the seeded colours of the other buildings and trees remain unchanged.
  for (const s of [-1, 1]) {
    for (const end of [false, true]) {
      const length = end ? d : w, edge = (end ? w : d) / 2;
      const count = Math.round(length / 4.35), pitch = length / count;
      function panel(k, u, y, out, width, height, depth) {
        const v = s * (edge + out);
        if (end) place(k, v, y, u, depth, height, width);
        else place(k, u, y, v, width, height, depth);
      }
      for (const floor of [first, second]) {
        const height = floor === first ? 3.65 : h - second - 0.28;
        for (let j = 0; j < count; j++) {
          const u = (j + 0.5) * pitch - length / 2;
          const tint = glass();
          panel(floor === first ? 'clear' : tint, u, floor + height / 2, 0.06, pitch, height, 0.15);
          panel('metal', u, floor + height / 2, 0.16, 0.065, height, 0.11);
          panel(tint, u, floor + height - 0.23, 0.17, pitch - 0.26, 0.46, 0.1);
        }
        panel('red', 0, floor + height + 0.13, 0.1, length + 0.26, 0.3, 0.58);
        panel('silver', 0, floor + 0.09, 0.08, length, 0.18, 0.28);
      }
      for (let j = 0; j <= count; j++)
        panel('brick', j * pitch - length / 2, h / 2, 0.13, 0.48, h, 0.65);
    }
  }

  // Long study tables facing the windows with a shared central divider.
  const desk = (k, u, y, v, ...size) => place(k, u, first + y, v, ...size);
  for (const side of [-1, 1]) {
    const v = side * (d / 2 - 2.25);
    for (let j = 0; j < 8; j++) {
      const u = (j - 3.5) * 4.85;
      desk('timber', u, 0.78, v, 3.34, 0.09, 1.21);
      desk('panel', u, 0.99, v, 3.22, 0.35, 0.04);
      for (const dir of [-1, 1]) {
        desk('metal', u + dir * 1.46, 0.39, v, 0.09, 0.78, 1.1);
        for (const offset of [-0.83, 0.83]) {
          const seat = u + offset;
          desk('slate', seat, 0.22, v + dir * 0.94, 0.33, 0.44, 0.26);
          desk('navy', seat, 0.46, v + dir * 0.94, 0.56, 0.09, 0.48);
          desk('navy', seat, 0.7, v + dir * 1.13, 0.56, 0.45, 0.08);
        }
      }
      desk('lamp', u, 3.7, v, 2.86, 0.08, 0.26);
    }
  }

  // Leave a central cross aisle. Use bands for distant rows and a few
  // individual spines on exposed shelves by the reference desk.
  for (let j = 0; j < 7; j++) {
    const u = -8.4 + j * 4.02;
    for (const side of [-1, 1]) {
      const v = side * 3.75;
      desk('wood', u, 1.11, v, 0.39, 2.22, 4.86);
      for (const end of [-1, 1])
        desk('timber', u, 1.13, v + end * 2.4, 0.71, 2.26, 0.11);
      for (const offset of [-0.78, 0.78])
        desk('metal', u, 1.13, v + offset, 0.73, 2.26, 0.046);
      for (let i = 0; i < 5; i++) {
        const y = 0.18 + i * 0.42;
        desk('stone', u, y, v, 0.73, 0.062, 4.8);
        for (let k = -1; k <= 1; k++)
          desk(['navy', 'red', 'stucco', 'slate', 'sky'][(i + k + j + 1) % 5],
            u, y + 0.2, v + k * 1.55, 0.63, 0.33, 1.49);
        if (j === 0)
          for (let k = 0; k < 15; k++) {
            const colour = ['timber', 'white', 'glass', 'brick', 'metal'][(k + 2 * i) % 5];
            const height = 0.26 + 0.04 * ((i + k) % 3);
            desk(colour, u - 0.338, y + 0.03 + height / 2, v + (k - 7) * 0.31, 0.06, height, 0.105);
          }
      }
      desk('lamp', u - 1.92, 3.7, v, 0.25, 0.08, 3.75);
    }
  }
  desk('timber', -15.46, 0.54, 2.64, 5.16, 1.08, 1.59);
  desk('white', -15.46, 1.12, 2.64, 5.31, 0.1, 1.71);
  for (const u of [-16.72, -14.2]) {
    desk('slate', u, 1.36, 2.62, 0.14, 0.39, 0.16);
    desk('ink', u, 1.57, 2.62, 0.75, 0.44, 0.09);
  }
}
