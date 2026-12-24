import { credits } from './export.mjs';
import fs from 'node:fs';
import { Script } from 'node:vm';
import { inspect, variants } from './model.mjs';

const template = fs.readFileSync(new URL('./viewer.html', import.meta.url), 'utf8');
fs.mkdirSync('dist/viewer', { recursive: true });

for (const variant of variants) {
  const { raw, items } = await inspect('models/' + variant, variant);
  const buildings = JSON.stringify(items).replaceAll('<', '\\u003c');
  const html = template
    .replace('VARIANT', variant)
    .replace('MODEL_CREATOR', credits.creator)
    .replace('MODEL_SOURCE', credits.url)
    .replace('MODEL_LICENSE', credits.license)
    .replace('VIEWER_LICENSE', fs.readFileSync('LICENSE', 'utf8'))
    .replace('BUILDING_DATA', () => buildings)
    .replace('ASSET_DATA', raw.toString('base64'));
  new Script(html.split('<script>')[1].split('</script>')[0]);
  const path = 'dist/viewer/' + variant + '.html';
  fs.writeFileSync(path, html);
  console.log(path);
}
