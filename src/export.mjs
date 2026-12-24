import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export const credits = {
  creator: 'OpenYagami © 2026 Ryota Shiohara',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  source: '横浜市「3D都市モデル（Project PLATEAU）横浜市（2024年度）」港北区の建築物LOD1を加工。慶應義塾 矢上キャンパスマップ参照。外装・地形等は概略。',
  url: 'https://www.geospatial.jp/ckan/dataset/plateau-14100-yokohama-shi-2024',
};

export function exportModel(scene) {
  const exporter = new GLTFExporter();
  exporter.register((writer) => ({
    beforeParse() {
      writer.json.asset.copyright = credits.creator + ' · CC BY 4.0 ' + credits.license
        + ' · ' + credits.source + ' ' + credits.url;
    },
  }));
  return exporter.parseAsync(scene, { binary: true });
}
