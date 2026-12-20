# モジュール定義 v1

modules/catalog.json の common が共通骨格・顔・表情の参照。hair、outfit、accessories は配列。各要素の id は全体で一意な文字列、label は表示名、type は hair / outfit / accessory。既定は ponytail と idol、装飾は default が false 以外。衣装の set は一体の構成品。

## 追加手順
1. 1024×1536 の原画基準で透過PNGを用意。modules/ 内の英数字、ハイフン、アンダースコアのファイル名を使用。image と同寸の mask はアルファで残す領域を指定。size は幅と高さ、at は左上から右・下方向の配置座標。order 昇順に合成。
2. 該当配列に追記。例は既存ピン画像での開発用オーバーレイ。通常のピンを外して試す。

    {"id":"sample","type":"accessory","label":"試験ピン","default":false,"image":"modules/pin-image.png","mask":"modules/pin-mask.png","at":[415,125],"parent":"head","order":150,"excludes":["pin"],"hair":["ponytail"],"outfit":["idol"]}

3. 髪型は hair の既存項目を複製し id、label、image、at、mask を変更。衣装は outfit で同様に行い physics の hem と gem で裾と宝石の倍率を指定。互換性を確認した既存装飾だけ hair / outfit の許可配列に新IDを追加。requires は必須ID、excludes は同時使用不可ID。npm run build 後にプレビューを開き、全解除して交換し、原画比較、顔回転、全身動作を確認。画像欠落はビルド時にエラー。起動時の読込失敗は当該項目を利用対象から外す。
4. 既存原画に描き込み済みの装飾に限り path は切り出し輪郭、under は非装着時の補完、hide は止める既存の髪・装飾層。新規重ね画像に path は指定しない。parent、pivot、mesh、parts は既存リグの対応情報。任意のボーンやメッシュを動的生成する機能は未実装。追加画像は共通変形前の重ね描きで、既定の髪・服を消すには覆い切れる補完込み画像が必要。order はこの合成段階の中で有効。帽子の前後分割や衣装別の体の隠蔽は未対応。

## window.PET
getAvailableParts() は使用可能な定義のコピー。getCoordinate() と getOutfit() は現在の組み合わせ。変更は成功時 true、不整合時 false で元の状態を維持。複数同時に変える場合は applyCoordinate を使う。

    const saved = PET.getCoordinate()
    PET.setAccessory('blue', false)
    PET.setHair('ponytail')
    PET.setOutfit('idol')
    PET.applyCoordinate({hair:'ponytail',outfit:'idol',accessories:['brown','pin']})
    PET.applyCoordinate(saved)
    PET.resetCoordinate()

tests/modules.cjs は実素材を変更せず、ブラウザ内だけで追加定義を注入する例。
