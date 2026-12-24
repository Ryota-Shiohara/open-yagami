import { credits } from './export.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box3, Vector3 } from 'three';
import { loadImage } from '@napi-rs/canvas';

export const variants = ['standard', 'lite', 'festival'];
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
  assert.equal(json.images?.length ?? 0, variant === 'standard' ? 15 : 0);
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
      assert.deepEqual(g.position.toArray(), [entry.x, 0, entry.z]);
      assert.equal(entry.sourceId, g.userData.sourceId);
      return [g.name, g.userData.label, bounds.getCenter(new Vector3()).toArray(), size];
    });
  assert.equal(manifest.length, 19);
  assert.equal(new Set(items.map(([name]) => name)).size, 19);
  assert.equal(Boolean(scene.getObjectByName('StairArt')), variant === 'festival');
  scene.traverse((m) => {
    if (m.isMesh && variant === 'standard') assert(m.material.map?.image?.width > 0);
  });
  console.log(variant, items.length, 'buildings', raw.length, 'bytes');
  return { raw, items };
}
