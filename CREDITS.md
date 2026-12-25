# 出典と加工内容

## 建物の配置と高さ

OpenYagami © 2026 Ryota Shiohara は、[3D都市モデル（Project PLATEAU）横浜市（2024年度）](https://www.geospatial.jp/ckan/dataset/plateau-14100-yokohama-shi-2024) の港北区建築物LOD1を加工しています。原典の著作権者は横浜市、配布元は国土交通省です。

G空間情報センターの[当該年度の個別利用条件](https://www.geospatial.jp/ckan/api/3/action/package_show?id=plateau-14100-yokohama-shi-2024)では、PLATEAUのサイトポリシーに従い、複製、公衆送信、翻案、商用利用が認められています。OpenYagami は原典を [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で利用しています。モデルを共有する場合の[表示例](LICENSE-ASSETS.md#クレジット例)を用意しています。

- [PLATEAU 3D Tiles 公開配信](https://docs.plateauview.mlit.go.jp/datasets/3d-tiles/)
- [使用した港北区のタイル索引](https://assets.cms.plateau.reearth.io/assets/1d/b1355d-4206-42f2-b75a-4b3831af1ac6/14100_yokohama-shi_city_2024_citygml_2_op_bldg_3dtiles_14109_kohoku-ku_lod1/tileset.json)
- [PLATEAU サイトポリシー](https://www.mlit.go.jp/plateau/site-policy/)

タイル内の建物を選び、キャンパスのローカル座標系に変換し、外接範囲と高さを抽出しました。`data/survey.json` の各項目は建物ID（gml）、高さ（height）、範囲（bounds、X最小・X最大・Z最小・Z最大の順）を持ちます。元タイルは同梱していません。GLBのメタデータには2024年度のデータセットへのリンクを収録しています。

## 形状と外観

- [慶應義塾大学 矢上キャンパス構内図](https://www.keio.ac.jp/ja/about/campus/yagami/map/) を棟の識別と配置の参考にしました。
- [慶應義塾の資料に掲載された創想館の写真（7ページ）](https://www.keio.ac.jp/files/e94ef775dff13d69437ed137e61088e9cb614a5255fce3e0a7a4a42cf5be8873#page=7) と提供写真を外観の参考にしました。構内図や写真の原本は同梱していません。通常版の画像テクスチャはプログラムで生成しています。

23〜26棟は一続きの形状から区分を推定し、16B棟などは構内図を参考に位置や外形を調整しました。階段の段数、柱間隔、窓、植栽、高低差、周辺道路との接続には映像用の近似があります。矢上坂は構図に合わせて配置しています。

OpenYagami は慶應義塾大学の公式プロジェクトではありません。名称は対象キャンパスの識別に用いています。

## 開発に使うライブラリ

- [Three.js](https://github.com/mrdoob/three) で形状の構築、glTFの書き出しと読み込みを行います。
- [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) でテクスチャを生成・検査します。

各ライブラリの利用条件はそれぞれの配布元を参照してください。

## 地形版の追加資料

- [国土地理院の標高タイル DEM5A](https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29095/12917.txt) を data/dem5a.txt に収録。標高を補間し、建物周囲や構内道を整形しました。data/plateau.json は横浜市の建築物LOD1から抽出した底面の高さです。
- [地理院タイル](https://maps.gsi.go.jp/help/use.html) の標準地図・全国最新写真を参照して配置を調整しました。地図画像と外観の参考写真は同梱していません。
- [YIL公式概要](https://yil.st.keio.ac.jp/about/) の36棟前、敷地奥行き約5 m、地上2階という情報をもとに外観を近似しました。
- YILの1階は、[YILの施設紹介](https://yil.st.keio.ac.jp/about/)と[安藤ハザマの設計解説](https://www.ad-hzm.co.jp/lp/ahad/feature/project05.html)を参考に、ガラス越しに見える段床や家具をコードで作成しました（ri0103）。段数、席数、寸法、色、配置は推定です。写真、図面、ロゴ、外部の家具モデルは取り込んでいません。
