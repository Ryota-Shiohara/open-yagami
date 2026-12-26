import { Quaternion, Vector3 } from 'three';

// 24棟: the campus guide routes access to 23 and 25 through the 1F pilotis.
// https://www.keio.ac.jp/ja/about/campus/yagami/map/
// Estimate the clearances, shopfront, columns and V braces within the
// existing footprint. The guide and photos are not embedded in the model.
export function pilotis(box, x, z, w, d, h, level) {
  const place = (k, u, y, v, ...size) => box(k, x + u, y, z + v, ...size);
  const front = d / 2, end = w / 2, half = 8.85;
  const height = level - 0.23;
  place('porcelain', 0, 0.045, 0, w, 0.12, d);
  place('white', 0, level - 0.1, 0, w, 0.22, d);
  for (const v of [1.03 - front, 0, front - 1.03]) {
    place('stone', 0, height - 0.22, v, w, 0.44, 0.58);
    for (let j = -5; j <= 5; j++) place('lamp', j * w / 12, height - 0.47, v, 2.28, 0.06, 0.24);
  }

  // The enclosed parts sit either side of a continuous east-west aisle.
  // Both ends remain open north-south towards Sosokan and Building 34.
  const aisle = 1.74;
  for (const side of [-1, 1]) {
    const v = side * (front - 0.94 + aisle) / 2;
    const depth = front - 0.94 - aisle;
    place('stone', 0, 0.47, v, half * 2, 0.94, depth);
    place('stone', 0, 3.58, v, half * 2, 1.19, depth);
    place('glass', 0, 1.95, v, half * 2 - 0.24, 2.08, depth - 0.18);
    for (const face of [side * aisle, side * (front - 0.94)]) {
      place('pane', 0, 1.96, face, half * 2, 2.05, 0.07);
      place('silver', 0, 0.94, face, half * 2, 0.09, 0.27);
      for (let j = -7; j <= 7; j++)
        place('metal', j * half / 7, 1.96, face, 0.06, 2.08, 0.16);
    }
    for (const u of [-end + 1.82, -half, half, end - 1.82]) {
      place('stone', u, height / 2, side * (front - 1.03), 0.78, height, 0.78);
      place('slate', u, 0.35, side * (front - 1.03), 0.84, 0.56, 0.84);
    }
    // Abstract shop doors facing the aisle, without signage or trademarks.
    const u = 3.43 * side;
    place('metal', u, 1.51, -aisle + 0.1, 2.73, 2.88, 0.15);
    place('navy', u, 2.79, -aisle + 0.2, 2.72, 0.33, 0.08);
    for (const s of [-1, 1]) place('mirror', u + s * 0.64, 1.39, -aisle + 0.2, 1.21, 2.37, 0.08);
    place('tile', side * 15.9, 0.117, 0, 0.33, 0.024, d);
  }
  place('tile', 0, 0.119, 0, w, 0.024, 0.33);
  for (const u of [-6, -2, 2, 6]) {
    place('timber', u, 0.55, front - 0.34, 2.79, 0.11, 0.55);
    for (const s of [-1, 1]) place('slate', u + s, 0.3, front - 0.34, 0.11, 0.4, 0.46);
  }

  // Three spans stand proud of the existing mullions on the Sosokan side.
  const axis = new Vector3(0, 0, 1);
  const columns = [-end + 1.82, -half, half, end - 1.82];
  const rise = (h - level) / 2;
  for (const u of columns) place('stone', u, level + rise, front + 0.6, 0.59, 2 * rise, 0.65);
  for (let i = 1; i < columns.length; i++) {
    const middle = (columns[i - 1] + columns[i]) / 2;
    const run = columns[i] - middle;
    for (const y of [level, level + rise]) {
      for (const sign of [-1, 1]) {
        const rotation = new Quaternion().setFromAxisAngle(axis, -sign * Math.atan2(run, rise));
        place('stone', middle + sign * run / 2, y + rise / 2, front + 0.65,
          0.46, Math.hypot(run, rise), 0.48, rotation);
      }
    }
  }
  for (const y of [level, level + rise, h])
    place('stone', 0, y, front + 0.52, w, 0.53, 0.77);

  // Unbranded model wayfinding facing Sosokan. A short panel above each
  // junction points along the passage to 23 (left) and 25 (right).
  for (const u of [-15.9, 15.9]) {
    const y = height - 1.1;
    place('navy', u, y, 0.7, 3.55, 0.65, 0.12);
    for (const s of [-1, 1]) {
      place('metal', u + s * 1.23, y + 0.72, 0.7, 0.052, 0.83, 0.06);
      place('aqua', u + s * 1.28, y, 0.78, 0.53, 0.05, 0.035);
      for (const t of [-1, 1])
        place('aqua', u + s * 1.46, y + t * 0.077, 0.78, 0.23, 0.05, 0.035,
          new Quaternion().setFromAxisAngle(axis, -s * t * Math.PI / 4));
    }
    for (const [dx, digit] of [[-0.77, 2], [-0.43, 3], [0.43, 2], [0.77, 5]]) {
      for (const v of [-0.2, 0, 0.2]) place('white', u + dx, y + v, 0.78, 0.24, 0.045, 0.035);
      place('white', u + dx + (digit === 5 ? -0.1 : 0.1), y + 0.1, 0.78, 0.04, 0.2, 0.035);
      place('white', u + dx + (digit === 2 ? -0.1 : 0.1), y - 0.1, 0.78, 0.04, 0.2, 0.035);
    }
  }
}
