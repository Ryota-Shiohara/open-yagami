import { credits } from '../export.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box3, Vector3 } from 'three';
import { loadImage } from '@napi-rs/canvas';


globalThis.self = globalThis;
globalThis.createImageBitmap = async (blob) => loadImage(Buffer.from(await blob.arrayBuffer()));

export async function inspect(folder, variant) {
  const raw = fs.readFileSync(folder + '/Yagami.glb');
  const manifest = JSON.parse(fs.readFileSync(folder + '/buildings.json', 'utf8'));
  assert.equal(raw.readUInt32LE(8), raw.length);
  const json = JSON.parse(raw.toString('utf8', 20, 20 + raw.readUInt32LE(12)));
  for (const [key, value] of Object.entries(credits)) {
    assert.equal(json.scenes[json.scene].extras[key], value);
    assert(json.asset.copyright.includes(value), key);
  }
  assert.equal(json.buffers.length, 1);
  assert(!json.buffers[0].uri);
  assert.equal(json.images?.length ?? 0, variant === 'terrain' ? 20 : 0);
  for (const image of json.images ?? []) assert(Number.isInteger(image.bufferView));
  const { scene } = await new GLTFLoader().parseAsync(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
    '',
  );
  const items = scene.children
    .filter((g) => g.name.startsWith('Bldg_'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((g) => {
      const bounds = new Box3().setFromObject(g);
      const size = bounds.getSize(new Vector3()).length();
      assert(Number.isFinite(size) && size > 0, g.name);
      const entry = manifest.find((m) => 'Bldg_' + m.id === g.name);
      assert.equal(entry.label, g.userData.label);
      assert.deepEqual(g.position.toArray(), [entry.x, entry.y, entry.z]);
      assert.equal(entry.sourceId, g.userData.sourceId);
      return [g.name, g.userData.label, bounds.getCenter(new Vector3()).toArray(), size];
    });
  assert.equal(manifest.length, 20);
  assert.equal(new Set(items.map(([name]) => name)).size, 20);
  assert.equal(Boolean(scene.getObjectByName('StairArt')), variant === 'festival');
  scene.traverse((m) => {
    if (m.isMesh && variant === 'terrain') assert(m.material.map?.image?.width > 0);
  });
  console.log(variant, items.length, 'buildings', raw.length, 'bytes');
  return { raw, items, scene };
}
import { Script } from 'node:vm';
import { ground, datum, elevation, shift, buildings } from './terrain.mjs';
const folder = process.argv[2] ?? 'models/terrain';
fs.mkdirSync('dist/viewer',{recursive:true});
const { raw, items, scene } = await inspect(folder, 'terrain');
let min = Infinity,
  max = -Infinity,
  maxError = 0,
  adjusted = 0,
  total = 0;
scene.traverse((m) => {
  if (!m.isMesh) return;
  for (const attr of Object.values(m.geometry.attributes))
    assert(attr.array.every(Number.isFinite), m.name);
  if (m.parent.name !== 'Ground') return;
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = p.getY(i);
    min = Math.min(min, y + datum);
    max = Math.max(max, y + datum);
    maxError = Math.max(maxError, Math.abs(y - ground(x, z)));
    if (Math.abs(y + datum - elevation(x, z)) > 0.5) adjusted++;
    total++;
  }
});
assert(maxError < 0.0001 && max - min > 17);
import { links } from './bridges.mjs';
import { routes } from './terrain.mjs';
const clearance = links.map(([a, b, x, z, X, Z, y]) => {
  const bridge = new Box3().setFromObject(scene.getObjectByName('Bridge_' + a + '_' + b));
  for (const id of [a, b])
    assert(
      bridge.intersectsBox(new Box3().setFromObject(scene.getObjectByName('Bldg_' + id))),
      a + '-' + b,
    );
  const gap = Math.min(
    ...Array.from(
      { length: 61 },
      (_, i) => y - 0.52 - ground(x + ((X - x) * i) / 60, z + ((Z - z) * i) / 60),
    ),
  );
  assert(gap > 2);
  return { a, b, gap };
});
for (const [name, w, pts] of routes) {
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [X, Z] = pts[i];
    for (let j = 0; j <= 100; j++)
      for (const b of buildings) {
        const dx = x + ((X - x) * j) / 100 - b.x,
          dz = z + ((Z - z) * j) / 100 - b.z;
        const t = (b.angleXZ * Math.PI) / 180;
        assert(
          Math.abs(dx * Math.cos(t) + dz * Math.sin(t)) > b.width / 2 ||
            Math.abs(dz * Math.cos(t) - dx * Math.sin(t)) > b.depth / 2,
          name + ' ' + b.id,
        );
      }
  }
}
const hall = scene.getObjectByName('Bldg_11').userData;
assert.deepEqual(
  hall.levels.map((l) => l.name),
  ['B2', 'B1', '1F', '2F'],
);
const threshold = hall.levels[2].y;
assert.equal(hall.entrance.recess, 2.2);
assert.equal(hall.entrance.y, threshold);
assert(hall.entrance.x < -129);
for (let x = -126; x <= -110; x += 0.5) assert(Math.abs(ground(x, -17) + 0.09 - threshold) < 0.001);
const report = {
  entrance: hall.entrance,
  levels: hall.levels,
  clearance,
  routes: routes.length,
  datum,
  shift,
  min,
  max,
  maxError,
  adjusted,
  total,
  centres: buildings.map((m) => [m.id, m.y, ground(m.x, m.z)]),
};
fs.writeFileSync('dist/terrain-check.json', JSON.stringify(report, null, 2));

const html = fs
  .readFileSync(new URL('viewer.html', import.meta.url), 'utf8')
  .replace('MODEL_CREATOR', credits.creator)
  .replace('MODEL_SOURCE', credits.url)
  .replace('MODEL_LICENSE', credits.license)
  .replace('VIEWER_LICENSE', fs.readFileSync('LICENSE', 'utf8'))
  .replace('BUILDING_DATA', () => JSON.stringify(items))
  .replace('ASSET_DATA', raw.toString('base64'));
for (const [, id] of html.matchAll(/querySelector\('#([\w-]+)'\)/g))
  assert(html.includes('id=' + JSON.stringify(id)), id);
new Script(html.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync('dist/viewer/terrain.html', html);
