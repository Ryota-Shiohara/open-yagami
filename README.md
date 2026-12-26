# ![OpenYagami — 慶應義塾大学 矢上キャンパスの3Dモデル](previews/open-yagami.png)

**[公開Webビューアで矢上キャンパスを見る / Explore Yagami Campus in 3D](https://www.ryotashiohara.com/projects/open-yagami)**

OpenYagamiは、慶應義塾大学 矢上キャンパスの非公式3Dモデルをオープンデータとして公開するプロジェクトです。GLB形式のモデルと棟別のJSONデータをダウンロードできます。地形版には創想館やYILを含む20棟と構内の高低差を収録し、通常版・軽量版・装飾版には19棟を収録しています。ビューアではキャンパス全体を見渡したり、建物を1棟ずつ表示したりできます。

OpenYagami is an unofficial open data project featuring 3D models of Keio University's Yagami Campus in Yokohama, Japan. Download the GLB models and building metadata in JSON, or explore the campus in the web viewer. The terrain edition includes 20 buildings, including Sosokan and YIL. The standard, lite and festival editions each include 19 buildings.

![矢上キャンパスの全景](previews/campus.jpg)

## モデルを選ぶ

| GLB | 容量 | 特徴 | 棟別データ |
| --- | ---: | --- | --- |
| [Terrain 地形版](models/terrain/Yagami.glb) | 50.1 MB | 高低差、渡り廊下、11棟の奥まった入口、創想館の曲面ガラス、YILの外観と1階の家具 | [JSON](models/terrain/buildings.json) |
| [Standard 通常版](models/standard/Yagami.glb) | 32.8 MB | 外壁・窓・樹木などのテクスチャを内蔵。タイル仕上げの大階段と矢上坂を収録 | [JSON](models/standard/buildings.json) |
| [Lite 軽量版](models/lite/Yagami.glb) | 7.4 MB | 建物や植栽を簡略化。全景の表示向け | [JSON](models/lite/buildings.json) |
| [Festival 装飾版](models/festival/Yagami.glb) | 14.7 MB | 祭りをイメージした彩色階段と電飾。画像テクスチャなし | [JSON](models/festival/buildings.json) |

GLBは単体で開けます。Blenderでは「ファイル → インポート → glTF 2.0」、Three.jsでは `GLTFLoader` を使用します。4版とも同じファイル名なので、保存時は版ごとにフォルダを分けてください。

| 創想館の大階段 | 電飾のある夜景 |
| --- | --- |
| ![階段から見上げた創想館](previews/stairs.jpg) | ![夜間の照明演出](previews/lights.jpg) |

作例には映像用の照明効果を加えています。装飾や夜景は創作で、現地の催事や点灯状況を示すものではありません。

## オフラインで見る

Node.js 24 と npm を使い、リポジトリのルートで次のコマンドを実行します。

```sh
npm ci
npm run viewer
```

`models/` の配布用GLBから、モデルを内蔵したHTMLを生成します。地形版は `dist/viewer/terrain.html`、通常版は `dist/viewer/standard.html`、軽量版は `lite.html`、装飾版は `festival.html` です。生成後は各HTMLを単独で WebGL 2 対応ブラウザで開けます。サーバーやインターネット接続は不要です。

- ドラッグで回転、Shift＋ドラッグで移動、ホイールでズームします。
- 建物を選ぶとその棟に近づきます。「この棟のみ」で周囲を非表示にできます。
- 地形版では「11棟入口」「西館」「東館」「YIL」で各外観を確認できます。Hキーで操作欄を開閉できます。
- 通常版と装飾版では「大階段」で地上視点に移動し、装飾の表示も切り替えられます。

## モデルを再生成する

Node.js 24 と npm を使い、リポジトリのルートで実行します。

```sh
npm ci
npm run build
```

生成したGLBと棟別JSONは `dist/terrain/`、`dist/standard/`、`dist/lite/`、`dist/festival/` に保存されます。

## モデルの構造

1単位は1 m。Y軸が上、原点は創想館付近、+Z方向が日吉側です。北はおよそ `(-0.375, 0, -0.927)` です。

- 建物は `Bldg_14`（創想館）のように棟番号で検索できます。07棟は `Bldg_07` です。
- `buildings.json` の `x` と `z` は各グループの基準点です。`sourceId` は原典の建物ID、`height` は原典に基づく高さです。複数棟が同じ原典IDを参照する場合があります。
- 通常版と装飾版の `Approach` は矢上坂、`Illumination` は電飾です。装飾版の `StairArt` は階段の彩色部分です。

地形版は Y=0 を標高25.1 mと仮定しています。11棟はB2・B1・1F・2Fの4層で、1F入口の後退距離は仮に2.2 mとしています。YILは独自に追加したため sourceId は illustrative で、位置と高さは推定です。

YILの1階は、通り側のガラス越しにLIVE HUBの段床、EAT & LEARNのカウンター、PICNICの曲線ベンチなどが見えます。家具の寸法や配置は推定です。

## 開発と検証

`data/survey.json` に既存3版共通の建物範囲と高さを収録しています。`src/standard.mjs`、`src/lite.mjs`、`src/festival.mjs` が各版の形状を組み立て、`src/materials.mjs` が通常版のテクスチャを描画します。

- `npm test` で同梱の4版を読み込み、棟数、基準点、テクスチャなどを検査します。
- `npm run build` で4版を再生成・検査し、GLBと棟別JSONを `dist/<版名>/` に出力します。元の都市モデルの再取得は不要です。
- `models/` は配布用です。変更を反映する際は生成結果を確認し、該当版のGLBとJSONを一緒に更新してください。

## 出典と利用条件

国土交通省 Project PLATEAU「3D都市モデル 横浜市（2024年度）」港北区の建築物LOD1を加工しました。外装や地形には推定を含み、室内は外から見える部分のみ簡略化しています。測量や避難経路の判断には使用できません。

| 対象 | ライセンス |
| --- | --- |
| 生成・検査コード、ビューアのプログラム | [MIT](LICENSE) |
| 3Dモデル、テクスチャ、JSON、作例画像 | [CC BY 4.0](LICENSE-ASSETS.md) |

商用利用、改変、再配布が可能です。コードの複製や重要部分の配布にはMITの著作権表示と許諾文を含めてください。モデルや画像を共有する際は、[クレジット例](LICENSE-ASSETS.md#クレジット例)に沿って作者・原典・ライセンスと加工内容を表示してください。モデル内蔵のHTMLには両方の条件が適用されます。

原典の著作権者は横浜市です。[出典と加工内容](CREDITS.md)にデータの取得元と利用条件をまとめています。
