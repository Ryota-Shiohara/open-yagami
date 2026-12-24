import { inspect, variants } from './model.mjs';
for (const variant of variants) await inspect('models/' + variant, variant);
