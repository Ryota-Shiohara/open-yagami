import { inspect, variants } from './model.mjs';
import fs from 'node:fs';

for (const variant of variants) {
  const folder = 'dist/' + variant;
  fs.mkdirSync(folder, { recursive: true });
  await import('./' + variant + '.mjs');
  await inspect(folder, variant);
}
