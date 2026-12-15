# 海が、空へ墜ちていく。｜『裂界合体 ヴァルゼクト』制作記録

2026年12月14日　[Apps一覧](../docs/index.html) · [正式版のソース](../valzect/) · [配布ビルド](../docs/valzect/) · [画廊のWebP](../valzect/public/art/)

**同じ地上戦を、背中から見比べてほしい。** どちらも手前から奥へ、火花を散らして高架を走る。初期案では朱の双鐘筒が背中をほぼ覆う。完成版では左右の翼軸の間に細い腰が見え、脚が路面を蹴る。その翼軸を追うと、次の戦場では前進翼の付け根になる。

| 初期案　天鐘合体 アカツガネ | 正式版　裂界合体 ヴァルゼクト |
| --- | --- |
| [![轟の背面と防潮鉄道](playtest/r1-v2/07.webp)](playtest/r1-v2/07.webp) | [![レイヴの背面と直立した海](rebirth/playtest/06-viaduct.webp)](rebirth/playtest/06-viaduct.webp) |
| [轟の原画](concepts/03-todoroki.webp) · [燕の斉射](playtest/phase4/sky-salvo.webp) · [鏡の照返し](playtest/r1-v2/stage3.webp) | [レイヴの原画](rebirth/concepts/03-form-ground.webp) · [スキュラの斉射](rebirth/playtest/12-swarm.webp) · [アストレアの収束光](rebirth/playtest/15-hexaray.webp) |

[第1章　初期案](#first) · [第2章　Rebirth](#rebirth) · [オーディオ全面刷新](#audio) · [最終検収と再現手順](#final)

<a id="first"></a>

## 第1章　初期案『天鐘合体 アカツガネ』

**夜明けを、殴って鳴らせ。** 午前5時59分で止まった鳴汐市。保線車・観測翼・環状衛星が合体し、低音、旋律、拍を街に取り戻す。最後の一拍を入れるのはプレイヤーの拳だ。

### 遊べるところまで作って、なぜボツにしたか

[初期の原画](concepts/01-first-peal.webp)では「鐘を鳴らす」を一目で伝えるため、胸に釣鐘を置き、頭に音叉、背に丸い環を載せた。生成時には大きな色面と少ない継ぎ目を指定した。5〜6頭身に見える胴、短い円筒状の腕、丸い輪郭が重なると、初見で目に入るのは玩具らしい親しみやすさだった。重い装甲がどう開き、どの軸で回るのかは読み取りにくい。

v2で火花や連携、必殺の見せ方を磨いても、静止した瞬間の機体は同じだった。ユーザーの指摘を受け、[全面リデザイン指針](06-redesign-directive.md)で原画の生成条件と骨格から作り直すことにした。残したのは三機を組み替える仕組みと、前の攻撃を変形で引き継ぐ遊びだ。

初期版のアプリと配布物は正式版に差し替えた。[原画10枚](concepts/)と[試遊・掲載画面76枚](playtest/)、当時のレビューと実装記録を以下に保存している。ログ内の旧パスやコマンドは制作当時のもの。

### 制作の流れ

| 時点 | 記録 | ここで決めたこと、試して分かったこと |
| --- | --- | --- |
| 出発点 | [00 制作依頼](00-mission-brief.md) | 三人称の奥行きを保ち、地上・空・宇宙で操作感を変える。 |
| Phase 1 | [01 企画書と生成プロンプト全文](01-concept-and-art.md) → [02 司令塔レビュー](02-phase1-review.md) | 「鐘」を物語と機体の中心に置く。攻撃直後の変形で、前の一撃を次の武装に引き継ぐ「残響合体」を設計。 |
| Phase 2 | [03 v1の実装・試遊記録](03-phase2-build-log.md) | 同じ部品を0.38秒で組み替える。最初の試遊で地上戦に苦戦し、攻撃予告と外装修復を追加。操作方法と検証フックも収録。 |
| Phase 3・Round 1 | [04 司令塔の19場面レビュー](04-phase3-r1-review.md) → [05 v2の修正と再検証](05-phase3-v2-log.md) | 背面の機首、側面カットの残光、黄金拳、合体と残響の見え方を再設計。通常キーで3戦場を完走し、38,900点・最大34 CHAIN・ランクAを記録。 |
| Round 2 → Phase 4 | [司令塔のライブ操作記録](playtest/r2-commander/) → [修正後の出撃と掲載画面](playtest/phase4/) | 戦場選択からの導入スキップでダイアログが再び開く現象を再現。フォーカスをゲームに渡してから次の入力を受け、Apps一覧にも掲載。 |

### 原画から実装へ

各番号は[企画書](01-concept-and-art.md)第7節の原画台帳と共通。生成時に参照した画像、採用理由、英文プロンプトは各項の「生成プロンプト全文」にある。左列は原寸、右列は実際のゲーム画面。

| 原画 | 見比べるポイント | ゲーム内のカット |
| --- | --- | --- |
| [01 最初の一打](concepts/01-first-peal.webp) | 胸鐘、日食、朱の拳を縦長の一枚に収める | [タイトル](playtest/title.webp)・[画廊の詳細](playtest/r1-commander/02-gallery-detail.webp) |
| [02 始発信号](concepts/02-three-voices.webp) | ガンテツ・シラハ・トキワが並ぶ発進の瞬間 | [分離出撃](playtest/r1-commander/05-launch-separated.webp) |
| [03 轟](concepts/03-todoroki.webp) | 双鐘筒を振り、足元に火花を引く | [打音弾](playtest/r1-v2/gun.webp) |
| [04 燕](concepts/04-tsubame.webp) | 拳のあった場所が双発ノズルになる | [12ロック](playtest/r1-v2/11.webp) |
| [05 鏡](concepts/05-mikagami.webp) | 翡翠の環を開き、三つの射点を残す | [照返し](playtest/r1-v2/stage3.webp) |
| [06 始発の来ない橋](concepts/06-breakwater.webp) | レールの消失点とヤライの爪 | [第一景](playtest/r1-v2/stage1.webp) |
| [07 雲に架かる海](concepts/07-cloudsea.webp) | タマユラを中心に白煙を左右に振る | [第二景](playtest/r1-v2/stage2.webp) |
| [08 午前五時五十九分の軌道](concepts/08-totality.webp) | ムミョウの背後に黒い太陽、右下に地球 | [第三景](playtest/stage3.webp) |
| [09 合体の中間姿勢](concepts/09-relay.webp) | 轟から燕へ、部品がすれ違う高さを見る | [変形途中](playtest/r1-commander/09-morph-mid-0to1.webp) |
| [10 天鐘一打・夜明け](concepts/10-daybreak.webp) | 背面から側面へ回り、拳の先から朝が広がる | [夜明けの一撃](playtest/r1-v2/daybreak.webp) |

### Round 1　同じ場面をv1とv2で比べる

[司令塔のv1撮影・19枚](playtest/r1-commander/)と[改善中の再撮影・28枚](playtest/r1-v2/)から、同じ技や局面を並べた。撮影フレームや標的は異なる。特に虚空撞拳は、拳そのものの造形と、照準や自機に隠れない軌道の両方を見直した。

| 場面 | v1 | v2 | 見どころ |
| --- | --- | --- | --- |
| 初回合体 | [06](playtest/r1-commander/06-launch-combining.webp) | [分離中](playtest/r1-v2/06.webp)・[着座](playtest/r1-v2/06b.webp) | 胴、両拳、翡翠の環が三拍で集まる。 |
| 轟の背面 | [07](playtest/r1-commander/07-stage1-gunfight.webp) | [07](playtest/r1-v2/07.webp) | 機首を三段に縮めて胴内に収納。架線柱と火花で移動速度を伝える。 |
| 撞拳 | [08](playtest/r1-commander/08-stage1-punch-hit.webp) | [08](playtest/r1-v2/08.webp) | 照準の金の弧で残響の残り時間を読む。 |
| 金砕流星 | [10](playtest/r1-commander/10-echo-01-meteor.webp) | [10](playtest/r1-v2/10.webp) | 敵を倒し切っても、最後の打点から光跡が10本広がる。 |
| 群燕 | [ロック](playtest/r1-commander/11-stage2-locking.webp)・[斉射](playtest/r1-commander/12-stage2-itano-salvo.webp) | [11](playtest/r1-v2/11.webp)・[12](playtest/r1-v2/12.webp) | ロック数と光る弾頭、左右に膨らむ白煙。 |
| 白線一閃 | [13](playtest/r1-commander/13-echo-12-laserchain.webp) | [13](playtest/r1-v2/13.webp) | 燕が放った弾と鏡の光線が交差。双発の間にも機首が残らない。 |
| 虚空撞拳 | [![修正前の黄金拳](playtest/r1-commander/14-echo-20-voidfist.webp)](playtest/r1-commander/14-echo-20-voidfist.webp) | [![鐘型ガントレット](playtest/r1-v2/fist.webp)](playtest/r1-v2/fist.webp) | [低い標的](playtest/r1-v2/14.webp)・[縦画面](playtest/r1-v2/14-mobile.webp)でも拳を追える。 |
| 側面フィニッシュ | [17](playtest/r1-commander/17-special-impact.webp) | [17](playtest/r1-v2/17.webp) | 核を破壊した瞬間に戦闘用の光線を消し、夜明けの光を別に描く。 |
| 06:00 | [19](playtest/r1-commander/19-clear-0600.webp) | [19](playtest/r1-v2/19.webp) | ランクと戦績が残る。ここは必殺撃破テストの結果で、通しプレイの点数は[05](05-phase3-v2-log.md)を参照。 |

### Round 2　出撃したのに、戦場選択に戻る

司令塔の試遊は[出撃](playtest/r2-commander/01-launch-v2.webp) → [地上の残響](playtest/r2-commander/02-live-stage1-resonance.webp) → [連続撃破](playtest/r2-commander/03-live-stage1-chain.webp)と進んだ。ところが戦場選択から雲海や軌道に入ると、背景は戦場に切り替わっているのに、手前にもう一度カードが並んだ。

| 操作 | 発見時 | Phase 4 再撮影 |
| --- | --- | --- |
| 第二景をクリック → Space → マウス右長押し、解放 | [戦場選択が再表示](playtest/r2-commander/04-live-stage2-mouse-salvo.webp) | [雲海で12ロック斉射](playtest/phase4/sky-salvo.webp) |
| 第三景をクリック → 導入スキップ → 鏡から轟 | [軌道の手前にダイアログ](playtest/r2-commander/05-live-stage3-orbit-echo.webp) | [Enterでスキップし虚空撞拳](playtest/phase4/orbit-echo.webp) |

ダイアログを閉じると、ブラウザは元の戦場選択ボタンにフォーカスを戻す。非表示の反映より先にSpaceが届き、キーを離した瞬間にそのボタンを再び押していた。初期版では出撃・導入・戦闘・再開時のフォーカスをキャンバスへ移した。この教訓を[現行の入力処理](../valzect/src/pilot.js)と[回帰テスト](../valzect/tests/game.mjs)にも引き継ぎ、カードを選んだ直後の Space と Enter を検査している。

初期版のApps一覧では原画01をカードにも採用。[1280px](playtest/phase4/apps-1280.webp)・[390px](playtest/phase4/apps-390.webp)・[320px](playtest/phase4/apps-320.webp)で、機体の顔と見出しが重ならないよう構図を調整した。

### 追加カットを探す

本編の比較表に載せていない試作、画廊、端末別の画面も残した。[playtest直下](playtest/)の `v2-*.jpg` はPhase 2の試作時に付けたファイル名。Round 1を反映したv2は [r1-v2](playtest/r1-v2/) にまとまっている。

| 用途 | カット |
| --- | --- |
| タイトルから発進まで | [v2タイトル](playtest/r1-v2/title.webp)・[原画一覧](playtest/r1-commander/01-gallery-grid.webp)・[戦場選択](playtest/r1-commander/03-stage-select.webp)・[第一景の導入](playtest/r1-commander/04-stage1-intro.webp)・[発進v1](playtest/convoy.webp)・[発進v2](playtest/r1-v2/convoy.webp) |
| 初期の戦場と決着 | [地上](playtest/v2-stage1.webp)・[空](playtest/v2-stage2.webp)・[軌道](playtest/v2-stage3.webp)・[最終カット](playtest/v2-final.webp)・[初期の決着](playtest/final1.webp)・[クリア](playtest/clear1.webp) |
| v1ビルドの記録 | [防潮鉄道](playtest/stage1.webp)・[雲海](playtest/stage2.webp)・[地球軌道](playtest/stage3.webp)・[夜明け](playtest/daybreak.webp) |
| 連続撃破と強化 | [CHAIN](playtest/r1-v2/chain.webp)・[S条件の検証中](playtest/r1-v2/chain-s.webp)・[暁鳴](playtest/r1-commander/15-overdrive-gyoumei.webp)・[必殺途中](playtest/r1-commander/16-special-mid.webp)・[強化選択](playtest/r1-commander/18-upgrade-screen.webp) |
| 画面幅の試行 | [小型メニュー](playtest/compact-menu.webp)・[小型地上戦](playtest/compact-ground.webp)・[地上縦](playtest/ground-phone.webp)・[空縦](playtest/sky-phone.webp)・[横持ち](playtest/phone-horizontal.webp) |
| タッチ操作の比較 | [v1タイトル](playtest/mobile.webp)・[v1戦闘](playtest/mobile-play.webp)・[v2タイトル](playtest/r1-v2/mobile.webp)・[v2戦闘](playtest/r1-v2/mobile-play.webp) |
| v2の視認性 | [演出軽減](playtest/r1-v2/reduced.webp)・[小型リザルト](playtest/r1-v2/small-clear.webp)・[横画面の照準](playtest/r1-v2/land.webp)・[横画面の戦績](playtest/r1-v2/land-clear.webp) |

<a id="rebirth"></a>

## 第2章　Rebirth『裂界合体 ヴァルゼクト』

**「地面は、こっちだ。」** 高架の右手でタンカーごと持ち上がった海が、空中戦艦の翼を引き、地球の外まで伸びる。最終打で水平線が戻ったとき、初めて雨が真下に降る。[直立する海](rebirth/playtest/06-viaduct.webp)と[雨の帰還](rebirth/playtest/21-rain.webp)が物語の両端だ。

### 原画5枚と、採用までの7枚

[01 新企画・骨格寸法と全12回の生成プロンプト](rebirth/01-rebirth-concept.md) → [02 原画審査と立体化の条件](rebirth/02-phase1-review.md)

地上と軌道の正面原画は、ヘルメットの天頂から顎先を1とすると**約9.2頭身**。3Dリグの基準は**9.1頭身**。金の冠と背負い物を除いて測った。右腕の三爪を大きく見せる劇中画は遠近が強いため、モデリングには正面図を使った。

| 採用原画 | 中間稿 | 比較する箇所 |
| --- | --- | --- |
| [01 劇中キービジュアル](rebirth/concepts/01-hero-keyvisual.webp) | [降下A](rebirth/studies/01-descent-A.webp) · [降下B](rebirth/studies/01-descent-B.webp) | 顔の大きさを両案の間に置き、右手前の三爪との距離を見せる。 |
| [02 分離三機](rebirth/concepts/02-three-machines.webp) | [配置A](rebirth/studies/02-carrier-A.webp) · [配置B](rebirth/studies/02-carrier-B.webp) | ガルダインの三爪、ヴェイルの翼、ヘキサードの反射面を追う。 |
| [03 レイヴ](rebirth/concepts/03-form-ground.webp) | [頭身検討](rebirth/studies/03-proportion-A.webp) | 頭を小さくしすぎた初稿から調整。肩の下と腰の横に空間を作った。 |
| [04 スキュラ](rebirth/concepts/04-form-air.webp) | [巡航姿勢](rebirth/studies/04-dash.webp) | 胴に寄った翼を前へ張り出し、後方からも左右の切先を見せる。 |
| [05 アストレア](rebirth/concepts/05-form-space.webp) | [無重力姿勢](rebirth/studies/05-zero-g.webp) | 双砲と冠を描き分け、四翼の間に左右3基ずつのビットを置く。 |

### ShadeLurk氏の変形動画とハンガーの8カット

[03 造形・撮影・干渉検査の記録](rebirth/03-phase2a-hangar-log.md) · [機体リグ](../valzect/src/rig.js) · [装甲と材質](../valzect/src/forge.js) · [PBRとHDR Bloom](../valzect/src/stage.js)

ShadeLurk氏の動画から残した4場面を、装甲の層、変形中の隙間、飛行形態の薄さを比べる基準にした。ハンガーでは2秒間の動きを手動で止められる。45%で見ると、頭部を収めた後に機首が上を向き、腰の刃が腕をかわしていく。

| 比較基準 | ヴァルゼクトの実機カット | 見どころ |
| --- | --- | --- |
| [人型](rebirth/ref/ref-01-battroid.webp) | [01 レイヴ斜め前](rebirth/hangar-check/01-rave-front34.webp) · [02 背面](rebirth/hangar-check/02-rave-rear.webp) | 金の三爪と黒鋼の腰、双発ノズルの間の光。 |
| [変形途中](rebirth/ref/ref-02-morph.webp) | [03 変形45%](rebirth/hangar-check/03-morph-rave-to-scylla.webp) | 胸郭、脚、翼が異なるタイミングで動く。 |
| [飛行前方](rebirth/ref/ref-03-fighter-front.webp) | [04 スキュラ斜め前](rebirth/hangar-check/04-scylla-front34.webp) | 銀の機首から風防を通って機背へ続く線。 |
| [飛行後方](rebirth/ref/ref-04-fighter-rear.webp) | [05 スキュラ後方](rebirth/hangar-check/05-scylla-rear34.webp) | 前進翼の先端、尾翼、ノズルの位置関係。 |
| [軌道原画](rebirth/concepts/05-form-space.webp) | [06 アストレア斜め前](rebirth/hangar-check/06-astraea-front34.webp) · [07 背面](rebirth/hangar-check/07-astraea-rear.webp) | 四翼と双砲を展開し、ビット6基を分離。 |
| [三機の原画](rebirth/concepts/02-three-machines.webp) | [08 分離三機](rebirth/hangar-check/08-three-machines.webp) | 合体時の部品を、三機に戻して見比べる。 |

[干渉テスト](../valzect/tests/clearance.mjs)で下翼と腕、砲先と脚、風防と冠などの交差を発見し、部品を退避させる順序と移動量を調整した。修正後は**非隣接126組 × 3経路 × 各101姿勢でBVH交差0件**。逆の3経路は対応する姿勢の行列が一致した。接合部やサンプル間の全姿勢は検査対象に含まない。

### ハンガーから本編へ

[04 本編の設計・操作・計測ログ](rebirth/04-phase2b-game-log.md) · [本編27枚](rebirth/playtest/) · [司令塔のライブ検収4枚](rebirth/commander-verify/)

背面視点で細い翼と射線が混ざらないよう、手前の雲を透かし、白煙の幅を増やし、光線の芯を細くした。初期案の「残響合体」は、三爪の打点、白煙の軌跡、六つの反射面を次の形態が引き継ぐ6通りの「断層継起」になった。

| 場面 | 自動撮影 | 司令塔のライブ操作 |
| --- | --- | --- |
| 出撃 | [タイトル](rebirth/playtest/01-title.webp) · [ハンガー](rebirth/playtest/02-hangar.webp) · [制作画廊](rebirth/playtest/03-gallery.webp) · [戦場選択](rebirth/playtest/04-select.webp) · [分離発進](rebirth/playtest/05-launch.webp) | [スキュラの鑑賞](rebirth/commander-verify/01-hangar-scylla.webp) |
| 高架 | [避難列車](rebirth/playtest/06-viaduct.webp) · [リッパー](rebirth/playtest/07-ripper.webp) · [裂爪流星](rebirth/playtest/08-relay.webp) · [バスティオン](rebirth/playtest/09-bastion.webp) | [地上連携](rebirth/commander-verify/04-live-ground-echo.webp) |
| 雲海 | [編隊](rebirth/playtest/10-clouds.webp) · [12機捕捉](rebirth/playtest/11-lock12.webp) · [スウォーム](rebirth/playtest/12-swarm.webp) · [リヴァイア](rebirth/playtest/13-levia.webp) | [白煙の斉射](rebirth/commander-verify/02-live-sky-salvo.webp) |
| 軌道 | [地球と水の帯](rebirth/playtest/14-orbit.webp) · [ヘキサ・レイ](rebirth/playtest/15-hexaray.webp) · [断層冠](rebirth/playtest/18-crown.webp) | [軌道連携](rebirth/commander-verify/03-live-orbit-echo.webp) |

- 敵の攻撃と強化　[盾と予告線](rebirth/playtest/16-shield-laser.webp) → [照射](rebirth/playtest/17-laser.webp) · [二択強化](rebirth/playtest/23-upgrade.webp)
- 決着　[覚醒](rebirth/playtest/19-overdrive.webp) → [天墜反転](rebirth/playtest/20-inversion.webp) → [雨](rebirth/playtest/21-rain.webp) → [戦績](rebirth/playtest/22-result.webp)
- タッチ操作　[縦のタイトル](rebirth/playtest/24-portrait-title.webp) · [縦の戦闘](rebirth/playtest/24-portrait-play.webp) · [横のタイトル](rebirth/playtest/25-landscape-title.webp) · [横の戦闘](rebirth/playtest/25-landscape-play.webp)

<a id="audio"></a>

### オーディオ全面刷新　白煙の先で爆発が続くまで

2026年12月15日　[05 音源の生成条件・加工・実測値](rebirth/05-audio-production-log.md) · [Web Audioミキサー](../valzect/src/audio.js) · [配布版の統合テスト](../valzect/tests/game.mjs)

[スキュラが12機を捕捉する場面](rebirth/playtest/11-lock12.webp)では、照準が増えるごとにロック音が半音ずつ上がる。[斉射](rebirth/playtest/12-swarm.webp)から着弾に移ると、今度は爆発音を5段階の音程で重ねる。単純波形で組み立てていた音を、手元のApple M5で生成した実音源に置き換えた。連射で音が埋もれないよう、音ごとに同時発音数と次の一音までの間隔を決めた。

| 音源 | 生成と仕上げ | 制作資料 |
| --- | --- | --- |
| [効果音15種](../valzect/public/audio/sfx/) | **MOSS-SoundEffect-v2.0** で生成したモノラル音源の前後を整え、短いフェードを加えた。変形では装甲が動き始める音と着座する音を分けた。 | [原音](rebirth/audio/raw-sfx/) · [生成記録](rebirth/audio/raw-sfx/manifest.json) · [実測](rebirth/audio/report_sfx.json) · [15種の周波数分布](rebirth/audio/sfx_spectrogram.webp) |
| [楽曲5曲](../valzect/public/audio/bgm/) | **ACE-Music-V1-Flash** で生成したステレオ曲を正規化。タイトル兼ハンガーと3戦場はループし、[雨の帰還](rebirth/playtest/21-rain.webp)では最後の曲を一度だけ流す。 | [原音](rebirth/audio/raw-bgm/) · [生成記録](rebirth/audio/raw-bgm/manifest.json) · [実測](rebirth/audio/report_bgm.json) |

曲は場面の切り替わりに0.75秒かけて重ねる。各曲のスペクトログラムを [タイトル](rebirth/audio/bgm_title_spectrogram.webp) → [高架](rebirth/audio/bgm_stage1_spectrogram.webp) → [雲海](rebirth/audio/bgm_stage2_spectrogram.webp) → [軌道](rebirth/audio/bgm_stage3_spectrogram.webp) → [エンディング](rebirth/audio/bgm_ending_spectrogram.webp) の順に追える。

配布版をヘッドレスChromiumで開き、初回操作後に20ファイルすべてがHTTP 200で届き、Web Audioでデコードできることを確認した。通常のハンガーで変形の開始音と着座音が鳴るタイミング、タイトルから3戦場とエンディングまでの選曲、戦闘中の再生回数を、音声出力をミュートして検査した。Apple M5のMetal環境では、1280×720で3戦場・斉射後・3ボスの各区間が平均60.0fpsだった。

<a id="final"></a>

## 最終検収と再現手順

- **リザルト**　[調整前](rebirth/phase-final/result-before.webp) → [調整後](rebirth/playtest/22-result.webp)。「もう一度出撃」の左端の装飾を内側の影に変更。両ボタンと各ラベルの中心を測り、パネル中心からの差がすべて0pxだった。
- **Appsの先頭カード**　[1280px](rebirth/phase-final/apps-1280.webp) · [390px](rebirth/phase-final/apps-390.webp) · [320px](rebirth/phase-final/apps-320.webp)。顔と炉心を上部に、作品名と出撃ボタンを下部に置いた。3幅で横にはみ出さず、カードから正式版のタイトルへ移動できる。対応表は[README](../README.md)と[CLAUDE.md](../CLAUDE.md)にある。
- **最終計測**　Apple M5、ヘッドレス Chromium、ANGLE Metal、1280×720。3戦場、12発斉射後、3ボスの計7区間はいずれも平均60.0fps。各90フレームの計測値。本編テストのコンソールエラー、ページ例外、HTTP 400以上の応答は0件。スマホ縦横はタッチエミュレーションで確認した。
- **再現**　`valzect/` で `bun install` → `bun run dev`。ハンガーは `?mode=hangar`、最終戦直行は `?stage=3&boss=1`。配布確認は `bun run build` → `bun run build:pages` → `bun run test`。[本編テスト](../valzect/tests/game.mjs)は本編27枚を再撮影する。[ハンガーの8枚](../valzect/tests/hangar.mjs)を更新する場合は `bun run capture`。
