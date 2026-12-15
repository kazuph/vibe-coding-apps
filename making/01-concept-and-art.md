# 天鐘合体 アカツガネ

**夜明けを、殴って鳴らせ。**

『天鐘合体（てんしょうがったい）アカツガネ』 / AKATSUGANE / `akatsugane`  
Phase 1 レビュー案 · 2026-12-14 · 1人用・背面視点の3Dアクションシューティング

| 地を滑る「轟」 | 空を裂く「燕」 | 軌道を滑る「鏡」 |
| --- | --- | --- |
| [![防潮鉄道](concepts/06-breakwater.webp)](concepts/06-breakwater.webp) | [![雲の峡谷](concepts/07-cloudsea.webp)](concepts/07-cloudsea.webp) | [![黒い太陽](concepts/08-totality.webp)](concepts/08-totality.webp) |
| 足元の火花を引きずって、敵の懐へ。 | 空一面にロックを撒いて、一気に放つ。 | 自分が通った場所から、もう一度撃つ。 |

### 最初に遊んでほしい5秒間

水門の下を滑り抜ける寸前、橋の先が崩れる。右拳が水門の爪を砕いた。その**拳がまだ光っているうちに「燕」を押す**。手首が背中へ回って噴射口になり、拳の光がそのまま噴射炎に変わる。割れたレールを蹴って海へ飛び出す。さっき殴った爪から飛び散った金色の破片が、逃げる敵を追いかけて一斉に曲がる。

この一連の動作にムービーの境目はない。押した瞬間に移動が変わり、直前の一撃が次の形態の攻撃になる。これを**残響合体**と呼ぶ。

[![拳から推進器へ](concepts/09-relay.webp)](concepts/09-relay.webp)

> レビューの焦点は、拳と噴射口が同じ物に見えるか、地上・空・宇宙で別の腕前を発揮できるか、変形を自分で決める理由があるかの3点。画像はすべてコンセプトアート。以下の操作、秒数、画角は試遊前の設計値である。

## 1　なぜ、鐘を背負って戦うのか

朝5時59分、鳴汐（なるしお）市の始発が橋の上で止まった。風は吹き、波は砕ける。それなのに踏切の音がしない。空には夜明けを覆う黒い天体「無明」。地上の音を奪い、空の白磁の鐘に閉じ込め、天体を回す三本の針を止めている。

海沿いの機関庫に残ったのは、線路を打って異常を探す保線車、風を読む観測機、軌道から時刻を送る衛星。この町を毎朝起こしてきた3機が、最後に受け取った始発信号で合体する。胸の鐘には舌がある。走れば揺れる。けれど最初は鳴らない。

- **地上で低音が戻る。** 水門が開き、車輪の継ぎ目の音が曲のキックになる。
- **雲を越えると高音が戻る。** 島の上だけが先に晴れる。解放した風が白い航跡に沿って旋律になる。
- **宇宙で拍が戻る。** 針を一本壊すごとに曲が一拍先へ進む。最後の一拍だけはプレイヤーの拳で入れる。
- **余韻。** 始発が同じ橋を渡る。線路の「カタン、カタン」と、さっき宇宙で聞いた二連の噴射音が同じリズムだったと分かる。時刻が6時00分になる。

勇者ロボの魅力は合体が決まる一拍、可変機の魅力は自分で引いた軌跡、三機合体の魅力は主導権の交代と捉えた。三つを一つの変形入力に集める。機体の顔、配色、敵、技名、音楽は本作独自のものにする。

## 2　3機の正体と組み替え

[![鳴汐の3機](concepts/02-three-voices.webp)](concepts/02-three-voices.webp)

| 機体 | 分離時のシルエット | 合体後も追える部品 | 合体音 |
| --- | --- | --- | --- |
| A　打鐘車 **ガンテツ** | 朱の双胴そり。車体中央から金の鐘が下がる | 左右一対の朱の鐘筒、頭部と音叉、胸鐘 | 腹に来る低い「ゴン」 |
| B　観測翼 **シラハ** | 黒い翼端、白い長いくちばし、二股の尾 | 機首、左右三枚ずつの硬い羽根、脛に割れる尾筒 | 高く抜ける「ヒュン」 |
| C　環状衛星 **トキワ** | 翡翠の環を三本の腕で支える三角ハブ | 三本の伸縮支柱と弧、三角の発光部 | 澄んだ「キン」 |

### 先頭・出力・支持の順に入れ替わる

先頭機が進路を決め、二機目が攻撃を外へ送り、最後の一機が姿勢を支える。三角ハブの三頂点に接続し、主機の頂点を進行方向へ回す。巡回する三通りを採用する。入力はどの形態へも直接飛べる。

| 合体順 | 前から見ると | Aの鐘筒 | Bの機首・尾筒・羽根 | Cの支柱・環 |
| --- | --- | --- | --- | --- |
| **轟（トドロキ） A→B→C** | 四角い肩、握り拳、太い二脚 | 両前腕に締結。拳がせり出す | 機首を折って背骨に収納。尾筒が左右の脛、羽根が肩の小翼 | 背中で三角を支え、環の下側を畳んで頭上に半円 |
| **燕（ツバメ） B→C→A** | 地平線を切る横長の矢 | 拳を引き込み、機尾に並ぶ双発ノズルへ | 機首を前へ。尾筒を水平に閉じ、羽根を大きく展開 | 支柱を伏せ、左右の翼根とエンジン上の橋に一弧ずつ配置 |
| **鏡（ミカガミ） C→A→B** | 空洞の多い真円に浮く半身 | 腰の下に吊り、独立して向きを変える | 機首を背へ。尾筒を背面の支柱に沿わせ、羽根を左右の照準腕にする | 支柱を伸ばし円を復元。三つの弧が射線を曲げる |

| 轟の正面と背面 | 燕の前上方と背面 | 鏡の正面と背面 |
| --- | --- | --- |
| [![轟](concepts/03-todoroki.webp)](concepts/03-todoroki.webp) | [![燕](concepts/04-tsubame.webp)](concepts/04-tsubame.webp) | [![鏡](concepts/05-mikagami.webp)](concepts/05-mikagami.webp) |

**見失わせない部品は一つ。** 金の胸鐘は全形態で同じ位置を回転軸にする。飛行時は鐘の口を進行方向へ倒す。背面に出る三角は、轟では背板、燕では鐘の表、鏡ではハブの金枠に重ねて光る。主機を替えてもプレイヤーの当たり位置はこの光の中心に保つ。

**絵から決め直した点。** 01の胸は当初「丸い開口」の想定だった。出力で舌のある釣鐘になったので、揺れで加速と急制動が分かる実物の鐘を採用した。02・03・05で翡翠の割れ目の数は揃っていない。動くのは支柱ごとの大きな弧が三つ。各弧に二枚の入れ子状の装甲を付ける。03の短い半円と05の大きな環の差は支柱の伸縮と装甲の重なりで出す。09に見える後部の赤い穴は接続ソケット。そこに飛んでくる鐘筒を含めて左右一対に数える。

### 変形を一手として成立させる

| 入力からの実時間 | 動きと手応え |
| --- | --- |
| 0〜0.08秒 | 新しい操縦特性を即時適用。背中の三角が縮み、留め具が外れる。前進も照準も保つ。 |
| 0.08〜0.24秒 | 外へ逃がした鐘筒と弧が、ハブを挟んで別々の高さを通る。新しい先頭機が前へ出る。09の見せ場。 |
| 0.24〜0.38秒 | 支柱が伸びて三点が順に噛む。着座の瞬間だけ外装がわずかに沈んで戻る。三音の最後に新主機の音が残る。 |
| 0.38秒 | 合体確定。直前の残響を放つ。あらかじめ押された次の形態はここから開始。 |

初回発進のみ、3機が橋の左右と上から入る長い合体を用意する。入力で短縮可。戦闘中はカメラを回さず、変形中も通常射撃と回避を受け付ける。同形態の再入力は無視し、別形態の予約は最新の一件に絞る。変形自体には無敵を付けない。

## 3　撃つ、かわす、鳴らす

### 操作案

3戦場を通してカメラは自機の背後。自動で画面奥へ進み、手前から敵を追い越す。照準は進行方向へ戻る弱い補助付き。マウスなしでも移動先の敵を狙える。左手で移動、右手で照準と攻撃を独立に扱えるようにする。

| 動作 | キーボード・マウス | ゲームパッド |
| --- | --- | --- |
| 移動 / 照準 | WASD / マウス位置 | 左 / 右スティック |
| 通常射撃 | 左クリック長押し | RT |
| 形態武装 | 右クリックで溜め、離して発動 | LT |
| 回避 | Space ＋方向 | A ＋方向 |
| 轟 / 燕 / 鏡 | 1 / 2 / 3 | X / Y / B |
| 広域攻撃 / 覚醒・必殺 | Q / E | LB / RB |
| 一時停止 | Esc | Start |

**通常射撃「打音弾」** は全形態共通の連射砲。弾切れなし。近い敵から順に陶片が飛び、照準の細い三角が命中のたびに内向きに跳ねる。右ボタンで狙っている間も撃ち続けられる。形態武装を溜めたまま変形を押すと、今の武装を先に放ってから組み替える。押し続けても次の武装を勝手に放たない。

| 形態武装 | 右ボタンの手触り | 何を残すか |
| --- | --- | --- |
| 轟 **撞拳（どうけん）** | 押すと片腕を引く。離すと正面へ衝撃の輪。射程内の大物に照準が合えば一歩で間合いを詰めて直撃し、白磁を割る | 最初に割った点に、金色の破片が浮く |
| 燕 **群燕（ぐんえん）** | 押したまま敵群をなぞる。敵ごとの最初の印を優先し、余りは大型の複数部位に配る。最大12ロック。離すと左右交互に発射し、外へ膨らんでから折り返す | ロック先の列と白い航跡が残る |
| 鏡 **照返し（てりかえし）** | 押すと現在位置の外周に三枚の鏡を置く。移動しながら狙いをずらし、離すとその場に残った鏡から三条の貫通レーザーが一点に集まる | 鏡の三点と交点を結ぶ光が残る |

### 残響合体の六通り

形態武装が有効な対象を捉えると三角の一辺が金に変わる。そこから約1秒、別形態を押すと残響を一度だけ引き継げる。燕は発射時、鏡は照射時、轟は命中時から数える。時間内に入力できたら着座まで権利を保持する。残響の攻撃から次の残響は生まれない。

| 直前 → 次 | 変形すると起きること | 使いたい局面 |
| --- | --- | --- |
| 轟 → 燕 | 打点から金の破片が飛び立ち、周囲へ扇状に追尾する | 硬い先頭を叩き、背後の編隊も追う |
| 燕 → 轟 | 斉射の照準のうち一番中央の印へ踏み込み、着弾と同時に拳で追い打ち | 護衛を剝がしながら親機の懐に入る |
| 燕 → 鏡 | 白い航跡の曲がり角に光点が灯り、印の列を一筆で貫く | 広がった隊列を端から薙ぐ |
| 鏡 → 燕 | 残した鏡から追加の三発が同じ交点に向かう | 弱点を狙い続けたまま自分は離脱する |
| 鏡 → 轟 | 交点に巨大な拳の輪郭が現れ、自機のパンチが遠くで炸裂する | 接近できない天体の殻を割る |
| 轟 → 鏡 | 打点の破片が鏡になり、裏側からも光が走る | 正面を閉じた大盾の裏に通す |

敵が先に消えた場合は、その場から最寄りの画面内の有効部位へ一度だけ引き継ぐ。対象が尽きていれば残光を弾消しの輪に変える。踏み込みは走路とカメラ範囲内で止める。画面外へ連れ去らない。

### 守りから攻めに転じる仕掛け

- **ジャスト回避「間」**。予告線が自機の三角に重なる直前にかわすと、敵と敵弾が約0.4秒だけ四分の一速になる。自機、入力、合体の時計は通常速度。残響の受付時間はスロー中も目減りしない。近接した一つの攻撃につき一回。失敗しても普通の回避はできる。
- **広域爆弾「大祓（おおはらい）」**。開始時に二発。金の波紋が自機から奥へ走り、小弾を消して雑魚を一掃する。大型の予告線とボスの部位は残す。白磁の部位を三つ壊すと一発回復、上限二発。補充が近いことを外周の三つの刻みで示す。
- **オーバードライブ「暁鳴（ぎょうめい）」**。部位破壊、ジャスト回避、残響命中で背中の三角が一辺ずつ点灯。満灯で任意発動。約8秒、形態武装の溜めが短くなり、合体するたび三音に一声ずつ和音が増える。三形態で武装を一度ずつ当てると、もう一押しで必殺。順不同。同じ形態だけで戦っても強化時間を使い切れる。
- **必殺「天鐘一打・夜明け」**。鏡が標的を環で挟む。燕が環をくぐって加速。轟の拳が画面奥へ突き抜ける。着弾直前に一瞬だけ音を引き、拳の先の白点、金の同心円、遅れて重い鐘の順で返す。通常戦では背面のまま。最終撃破が確定した時だけ10の側面カットへつなぐ。

被弾は外装三枚で受ける。最後の一枚を失えばその戦場の冒頭から再挑戦。戦場を越えると一枚修復。無傷や速さは結果画面で称える。最初の一周で三形態と必殺をすべて使えるようにする。成長はボス撃破後の二択に絞る。水門後は「ロックを一度に二個拾う / 回避成功で近くの敵を自動ロック」、雲海後は「鏡を残す時間が延びる / 撞拳の輪が一度戻る」。その出撃中だけ有効。同じ入力で別の連携を試せる。

## 4　三つの戦場は、一続きの上昇

どの形態も全戦場で呼べる。**移動できる空間は戦場が、そこでの曲がり方と攻め方は形態が決める。** 戦場の切り替わりで強制的に別の機体に乗せない。

| 戦場 | 轟 | 燕 | 鏡 |
| --- | --- | --- | --- |
| 地上 | 足裏で火花を引く。左右の切り返しと踏み込み | 路面すれすれを高速滑空。段差を越す | 低く浮き、曲がる前に置いた鏡から側面を狙う |
| 地球の空 | 足裏噴射で急制動。追い越しかけた大物を殴る | 旋回に合わせてバンク。加速しながら面でロック | 空中に静止点を置き、振り子が戻る位置を射抜く |
| 宇宙 | 逆噴射で横滑りを止め、照準方向へ一歩詰める | 残骸の隙間を貫き、散った標的を回収する | 横滑りを残しつつ独立照準。過去の位置から交差射撃 |

### 第一景　始発の来ない橋 · 閉門蟹「ヤライ」

[![閉門蟹ヤライ](concepts/06-breakwater.webp)](concepts/06-breakwater.webp)

カメラを腰の後ろまで下げる。濡れた枕木、足元の火花、遠くのクレーンが別々の速さで流れる。A/Dで連続的に左右へ滑り、Wは踏み込み、Sは制動。地面をたたくと水しぶきが左右の海まで届く。初めの敵は線路上に一直線に置き、通常射撃で三体が順々に弾ける快感を先に渡す。

**ボスの解き方。** 水門そのものが脚で歩いてくる。片爪が持ち上がり、路面の反射が桃色になった後に低い衝撃波。空いている側に逃げるか、正面から回避して関節の菱形を砕く。壊した側は波が出なくなる。片爪で門の中央が開き、両爪で頭上の核が降りる。片側だけ壊して鏡で内側へ通す早解きも可能。門の向こうに空が見えたら、最後のレールが跳ね上がる。

### 第二景　雲に架かる海 · 吊鐘翼「タマユラ」

[![吊鐘翼タマユラ](concepts/07-cloudsea.webp)](concepts/07-cloudsea.webp)

橋を飛び出すとカメラが引き、足元にさっきの港が小さく残る。W/Sが上昇・下降に替わることを最初の無害な雲の切れ目で教える。ここではスティックを倒した分だけ機首が傾き、離すと水平へ戻る。画面の端で雲をちぎり、照準の周りは青空のままにする。

**ボスの解き方。** 雲から黒い翼が出てくる前に海面を巨大な影が横切る。左右の護衛をなぞりつつ、腹の白い三つの鐘を狙う。左の鐘は護衛、右は横風、中央は降下する波紋を発生。壊した順に攻撃と対応する不協和音が消える。振り子が重なる瞬間に鏡で二つまとめて貫ける。最後の鐘が落ちると雲の天井に丸い穴が開く。白煙が途切れ、噴射光だけが残る。

### 第三景　午前五時五十九分の軌道 · 止日天「ムミョウ」

[![止日天ムミョウ](concepts/08-totality.webp)](concepts/08-totality.webp)

地平線を右下へ退ける。前進を続けつつWASDは画面平面上の加速になる。入力を離しても横滑りが残り、逆入力か轟への切り替えで止まれる。カメラは上下を固定。近い陶片が画面端を流れるので、星の動きが少なくても速度が分かる。

**ボスの解き方。** 三本の針の先には目を閉じた白磁の面。長針は細い薙ぎ払い、短針は破片の壁、秒針は自機が少し前に通った点を撃つ。自分を追う光を誘導し、移動前に置いた鏡から逆に撃ち返す。一面割るごとにその針が止まり、破片の向こうに朝の色が戻る。三面を割ると中央の核が露出し、奪われた音が戻って暁鳴が満ちる。通常攻撃でも削り切れる。必殺を決めた場合は最後の拳が空を割る。

[![天鐘一打・夜明け](concepts/10-daybreak.webp)](concepts/10-daybreak.webp)

## 5　画面と音の設計

[![夜明けのキービジュアル](concepts/01-first-peal.webp)](concepts/01-first-peal.webp)

**色と輪郭で誰の動きかを分ける。** 朱塗りの筒、生成りの羽、翡翠の弧が味方。金は攻撃が当たった瞬間、水色は自分が操作できるもの。敵は黒い構造にひびの入った白磁、弱点は桃色の菱形。予告は中空の破線、実際に当たる攻撃は白い芯のある実線。色を抜いても三角と菱形、破線と実線で読めるようにする。

| 用途 | 色の目安 | 画面のどこで効かせるか |
| --- | --- | --- |
| 朱 / 藍 | `#DA3721` / `#232039` | 腕と胴の間に暗い関節を挟み、拳の動きを切り出す |
| 生成り / 墨 | `#FFE9C8` / `#201C23` | 明るい雲と重なっても翼端だけは残る |
| 翡翠 / 真鍮 | `#23765C` / `#F0AE43` | 石の筋と金属の縁。空と宇宙で環の大きさが変わる |
| 水色 / 紅紫 | `#55F7FF` / `#FF248F` | 自機中心と敵の危険箇所。常時光る面をここに絞る |

**背中を計器にする。** 三角の中心点が被弾判定、三辺は覚醒の蓄積。残響が残る間だけ、外側にもう一重の金の線を走らせる。常設HUDは左下の外装・爆弾、画面中央近くの照準、ボス時の上端の部位列。ロック印は敵の輪郭外へ逃がし、同じ部位への複数ロックは印を重ねず小さな刻みで足す。画面外から飛んでくる攻撃は辺に菱形が寄ってから入る。

**構図の補正。** 06・08の自機は画面高のほぼ半分を占める。この迫力は登場時だけに使う。操作中の初期案は轟が画面高の約3割、燕が画面幅の約3割、鏡が画面高の約4分の1。照準に重なる場合はカメラを横にずらし、最後に環の手前だけを薄くする。地上は低い視点、空は少し引いた広角でロールを機体より弱く、宇宙は水平を保って中心からずらす。照準に連動して地平線まで傾けない。

**衝撃に強弱をつける。** 通常弾は小さな欠片と短い金属音。弱点が割れた瞬間だけ、割れた部品の動きを約0.06秒止める。そこから破片を追い越させて、低音を一発入れる。カメラの反動は毎弾足さず、直近で一番強いものを減衰させる。画面揺れ・閃光の軽減、音量・ミュートを用意する。無音でも音に対応する三角の明滅と波紋で結果を伝える。

## 6　Phase 2 に渡す Web 3D 設計

### 配置と選定理由

[既存アプリのビルド設定](../todo-pilot/package.json) と [相対パス設定](../todo-pilot/vite.config.js)、[カメラと描画の実例](../todo-pilot/src/main.js) を確認。今回も **Vite ＋ ES modules（JavaScript）＋ Three.js / WebGL ＋ Web Audio** を第一案とする。小さな静的アプリとして独立して配布でき、部品の階層、カメラと射線、煙の曲線を直接調整できる。バージョンは実装時に依存関係を確認して固定する。

| 将来のパス | 役目 |
| --- | --- |
| `akatsugane/index.html`、`src/`、`public/` | 起動ページ、編集用ソース、配布するモデル・音・圧縮済みタイトル素材 |
| `akatsugane/vite.config.js`、`package.json` | 相対基準 `./`。アプリ直下で `bun run dev` と `bun run build:pages` を使える構成。出力先は専用の `../docs/akatsugane/` のみ |
| `docs/akatsugane/` | 静的配信用の成果物。サブディレクトリから直接起動して画像・音・モデルの読み込みを確認 |
| `docs/index.html`、`README.md`、`CLAUDE.md` | 一覧カードのリンクは `./akatsugane/`。対応表にはソースと配布先、内容を追記 |
| `making/` | 原画、生成記録、今後の比較用スクリーンショット。原寸PNG一式をゲームの起動時に読み込まない |

### 同じ3D部品で3形態を動かす

1. **機体。** 胸鐘の下にA・B・Cのローカル座標を置き、左右の鐘筒、握り拳、脛、翼根、支柱、翡翠装甲を剛体の子ノードにする。外装は面取りした低分割の立体、鐘は段のある回転体、羽根は厚みのある三枚の板。遠目で同化する小さな継ぎ目は材質側に寄せる。原画は造形と色の見本にする。
2. **合体。** 分離時と三形態の各接続位置・回転を姿勢データに分ける。往復六経路に対し、移動の中間点だけ個別に設定する。拳を収納してから鐘筒の口を回す。翼は肩を抜けてから開く。大きさを変えて部品を消さない。着座後も入力前の移動速度を新しい戦場制限内へ引き継ぐ。
3. **見た目。** 二段階のセル影、薄い輪郭、金属の縁に絞った明部、遠くの背景に空気遠近。地上は濡れた路面と流れる影、空は奥行きの異なる雲塊と海面の影、宇宙は地球の球面と大小の破片で距離を見せる。三戦場の舞台と当たり判定は立体空間で一致させる。
4. **音。** ユーザーが開始操作をした後に音を有効化。低い打音、短い風切り、少しずれた金属倍音を別々に鳴らす。三形態の決め音と伴奏の三声を共通の拍で管理する。ロックが重なれば音量を足す代わりに音程を上げる。

### シミュレーションと演出の境界

| 担当（`src/` 配下の案） | 入力と出力 | 守ること |
| --- | --- | --- |
| `input` / `loop` | キー・ポインタ・パッド → 移動、照準、押下と解放 → 固定刻みの更新 | 描画間に押した入力は一度だけ消費。非表示時は停止し、復帰時に溜まった時間を流さない |
| `stage` / `camera` | コース上の進行距離と左右・上下の偏位 → 自機座標と追従カメラ | 自機の前方を常に奥へ。地面の拘束、空の復元、宇宙の慣性は独立。ボス戦中も足元を流す |
| `mecha` / `resonance` | 形態、武装、最後の有効打 → 関節姿勢と一度きりの連携 | 残響に元形態・発生点・対象ID・軌跡・期限を保存。画面上のエフェクトが消えても判定は残す |
| `combat` / `boss` | 照準の投影位置・奥行き・生存部位 → ロック、命中、破壊イベント | 部位ごとに発射口と攻撃予告をひも付ける。破壊した部位は次の発射とロック候補から即時除外 |
| `view` / `fx` / `audio` | 同じ破壊・変形イベント → 姿勢補間、HUD、振動、音 | スロー時にも入力と表示は更新。音と得点の二重発火を防ぐ |

**多重ロックの描き方。** フレームごとに生きた部位を一度投影し、照準からの距離と奥行きで候補を作る。発射直後は左右別の弧、次に追尾、最後は短い直進。目標が消えた弾は同じ候補列から一度だけ再照準。軌跡は直近の通過点を帯にして描き、尾から細くする。白煙は中央の予告線の近くで透明度を下げる。レーザーは光跡と判定に同じ線分列を用い、高速弾は前回位置から今回位置までを調べてすり抜けを防ぐ。

**混雑時の優先順位。** 同じ陶片・枕木・小型機はまとめて描画し、弾と煙の領域を再利用する。実機で負荷が出たら、まず煙のサンプル数、遠い雲、発光処理の順に比較する。敵の数、ロック上限、攻撃予告、残響受付を描画設定で変えない。

### 試遊で確かめる順番

| 同じ場面で比べるもの | プレイヤーに起きてほしいこと | 手掛かりと次の調整 |
| --- | --- | --- |
| 橋で最初の一撃から燕へ | 次も自分で変形して追撃したくなる | 拳から炎への連続性と、押下から旋回までを録画で見る。重ければ外装の動きより先に操縦を返す |
| 雲間で最大斉射と横風を重ねる | 自分がつけた印の列を追いながら次の隙間が読める | 弾道を消した比較画も残し、白煙の太さとカメラのロールを別々に変える |
| 軌道で鏡を置き、横へ流れながら撃つ | 昔の位置から来た光だと分かる | 鏡と自機の間隔、残光、敵の予告線を無音でも見分けられるか確認 |
| 三形態の往復と最終撃破 | 翼や環を見失わず、自分の入力で朝が来たと感じる | 六経路、攻撃中の予約、対象消滅、低い描画頻度、演出軽減を試す。通常撃破と必殺撃破の両方を見る |

Phase 2 はレビュー後に着手する。ログイン不要のローカル版をヘッドレスのPlaywrightで操作し、同じ敵配置で比較した画と操作記録を `making/` に保存する。実際の操作感は別に試遊して見直す。今回の10枚はその比較元であり、プレイ結果はまだない。

## 7　原画台帳と生成プロンプト全文

Codex 内蔵 `image_gen` で各1回、計10枚を生成。全件とも `transparent_background=false`。原寸PNGのまま保存した。以下のパスは指定worktreeのルートからの相対パス。各見出しから原寸を開ける。参照欄はツールに渡した画像の順番で、英文は共通部分を含む入力全文。

保存先  
`/Users/kazuph/src/github.com/kazuph/vibe-coding-apps/.worktree/feature/super-mecha-shooter/making/concepts/`

**生成の流れ**　01で意匠を決定 → 02〜05で分離機と各形態の前後を検討 → 06〜08で操作視点を検討 → 09・10で変形中と決着の瞬間を補う。

### [01　最初の一打｜キービジュアル](concepts/01-first-peal.webp)

`making/concepts/01-first-peal.webp` · 1024 × 1536 px  
参照画像　なし  
生成時のファイル名　`exec-7bc9b764-3788-49ec-bcb9-7f4b55214c4f.png`

**ポスターのように一目で主役が分かるか。** 頭上の日食と光輪、胸の釣鐘、手前に飛び出す朱の拳を採用。タイトル画は縦長のまま片側に置き、反対側に開始操作を置く。黒い翼端は雲の中の視認性にも使う。

<details>
<summary>生成プロンプト全文（01）</summary>

```text
Use case: stylized-concept. Original Japanese super robot action game, theatrical key visual, tall 2:3 painted anime poster without lettering. The first sunrise in a city of stopped clocks.
A single titanic heroic combining robot lunges toward us, low three-quarter front, head high against luminous sky, one enormous clenched fist thrust forward with foreshortening, other arm pulled back. Show the entire powerful silhouette down to the feet. Distinct design from scratch: a vermilion fire-engine torso, a glowing circular brass temple bell mouth recessed into its chest with a cyan equilateral triangle inside; gigantic lacquer-red flared bell-shaped gauntlets with thick stepped brass rims and dark articulated fists; midnight indigo joint frame. Compact charcoal masked face, luminous turquoise eye slit, short upright gold tuning-fork crest with two parallel tines. Two swept ivory swallow wings with ink black tips on its back, sleek ivory armored shins, a single huge split jade mechanical halo in three curved pieces floats behind shoulders, separated by bright sunlit gaps. Bold simple color blocks, few fine seams, expressive monumental proportions.
Far below, tiny Japanese coastal rooftops, sea wall and railway lines, spray and amber sparks. Peach light breaks through a charcoal eclipse; clouds roll away in concentric pressure rings. Hand-inked anime film cel shadows, lush gouache background, controlled grain, strong reflected blue shadow, dazzling copper-gold edge light. Big iconic graphic read even as a thumbnail. No text, no logos, no human, no other robot, no animal face, no V crest, no handheld weapon, no photorealism.
```

</details>

### [02　始発信号｜分離3機](concepts/02-three-voices.webp)

`making/concepts/02-three-voices.webp` · 1536 × 1024 px  
参照画像　[01-first-peal](concepts/01-first-peal.webp)  
生成時のファイル名　`exec-33ca1378-db9a-4b03-b9b9-9adfeffd7251.png`

**合体前にどの部品がどこから来たか分かるか。** 発進時に保線車は線路、シラハは海面、トキワは上空から同じ三角へ寄せる。車体のそりを拳のガイドに、尾筒の赤い末端をつま先に転用する。

<details>
<summary>生成プロンプト全文（02）</summary>

```text
Use case: stylized-concept. A wide 3:2 Japanese animation mechanical design plate on a clean warm unprinted ivory paper background. Reference 1 is the original game's hero, use as exact part and color reference. Crisp inked hard surface contours with fine bevel highlights, hand-painted cel shadows in muted indigo, saturated vermilion enamel, patinated jade, ivory, black wing tips and polished brass. Economical panel lines, blocky iconic shapes, elegant engineered hinges. Entire silhouettes clearly separated with breathing room on all sides, neutral studio light, gentle contact shadows. No text, symbols except the turquoise triangle emblem, captions, numbers, scenery, borders, arrows, pilot, watermark or logo.
Design the THREE SEPARATE original small vehicles that combine into that robot. Just THREE different vehicles, each once, in a pleasing triangle arrangement like a precision diecast model catalog, each seen obliquely from above facing toward the lower left, without overlaps. No humanoid in this image.
TOP CENTER: compact heavy vermilion armored rail locomotive sled with an indigo inset windshield and TWO large parallel red flared brass-rimmed bell housings at its sides (future fists tucked inside), actual engraved golden bell below its windshield, small gold U tuning fork on roof. 
BOTTOM LEFT: supersonic ivory mechanical swallow spaceplane with long pointed nose, dark canopy, two scissored ivory tail pods that echo the white lower legs, upswept blades like feathers tipped black, two small red landing pads.
BOTTOM RIGHT: mysterious jade orbital drone, exactly THREE separated thick curved jade segments together forming a near complete floating circle around a suspended navy triangular hub, luminous turquoise triangle, amber verniers, dark radial hinges. All three vehicles have the same glowing hollow cyan triangle insignia.
```

</details>

### [03　轟｜地上形態](concepts/03-todoroki.webp)

`making/concepts/03-todoroki.webp` · 1536 × 1024 px  
参照画像　[01-first-peal](concepts/01-first-peal.webp)  
生成時のファイル名　`exec-37fd632f-e702-4dc6-831a-5285e857f8a3.png`

**拳の大きさと、背面で見える中心点を両立できるか。** 右図を通常プレイの基準にする。羽根は肩幅へ畳み、踏み込む側だけ開く。左図のベルの縁は二重の金帯で太さを出す。

<details>
<summary>生成プロンプト全文（03）</summary>

```text
Use case: stylized-concept. A wide 3:2 Japanese animation mechanical design plate on a clean warm unprinted ivory paper background. Reference 1 is the original game's hero, use as exact part and color reference. Crisp inked hard surface contours with fine bevel highlights, hand-painted cel shadows in muted indigo, saturated vermilion enamel, patinated jade, ivory, black wing tips and polished brass. Economical panel lines, blocky iconic shapes, elegant engineered hinges. Entire silhouettes clearly separated with breathing room on all sides, neutral studio light, gentle contact shadows. No text, symbols except the turquoise triangle emblem, captions, numbers, scenery, borders, arrows, pilot, watermark or logo.
Create a turnaround with exactly TWO full-length views of the SAME ground form robot at equal scale, fully visible head to toe. Left half: three-quarter front in a strong neutral wide stance. Right half: DIRECT REAR VIEW of the same stance showing the back rig, key for a third-person game. Match the ref's actual hanging temple bell in the chest, dark hands inside red bell gauntlets, U-shaped straight parallel gold crest, powerful red torso, indigo joints, white shins, red toes. Keep the two ivory winglets compact folded like a swallow's tail on the back, mechanically layered black-tipped feather plates. Exactly THREE separate curved green jade arcs make ONE interrupted round floating halo behind each upper back. Centre of back features cyan triangle socket. Feet flat, fists at sides. Avoid chibi, no cutoffs.
```

</details>

### [04　燕｜飛行形態](concepts/04-tsubame.webp)

`making/concepts/04-tsubame.webp` · 1536 × 1024 px  
参照画像　[01-first-peal](concepts/01-first-peal.webp)  
生成時のファイル名　`exec-14ebc5ca-8b45-4170-bb41-7a55c888167a.png`

**拳が噴射口になったと背後から気づけるか。** 下図の二つの青い円を加速の指標にする。旋回時には外側の翼を広げ、内側を重ねる。上図の機首から尾までの長さを変形中も追えるようにする。

<details>
<summary>生成プロンプト全文（04）</summary>

```text
Use case: stylized-concept. A wide 3:2 Japanese animation mechanical design plate on a clean warm unprinted ivory paper background. Reference 1 is the original game's hero, use as exact part and color reference. Crisp inked hard surface contours with fine bevel highlights, hand-painted cel shadows in muted indigo, saturated vermilion enamel, patinated jade, ivory, black wing tips and polished brass. Economical panel lines, blocky iconic shapes, elegant engineered hinges. Entire silhouettes clearly separated with breathing room on all sides, neutral studio light, gentle contact shadows. No text, symbols except the turquoise triangle emblem, captions, numbers, scenery, borders, arrows, pilot, watermark or logo.
Create exactly TWO views of one radically transformed combined AIR mode machine, a beautiful supersonic swallow shaped fighter jet, absolutely NO humanoid anatomy or robot head. All the same parts of reference 1 now form a single sleek birdlike aircraft. Long narrow ivory spear nose with dark navy canopy and tiny gold U crest antenna; huge swept ivory scissor wings of three layered rigid plates with black tips; compact red central spine carrying the gold bell with its turquoise triangle. Both vermilion bell gauntlets now point backwards as two prominent flared brass-rimmed engine exhausts joined into the fuselage, empty dark openings with cyan hot cores. Three jade arcs flatten into canards, one over each wing root and one transverse bridge across the engines. Split tail. 
Top half: entire jet in a high front three-quarter banking view. Bottom half: same jet from directly BEHIND and slightly ABOVE at a shallow chase camera angle, showing both bell engines and broad wing silhouette, ready to race into the distance. Two complete separate aircraft views. No standing mecha, no limbs, no external ring.
```

</details>

### [05　鏡｜軌道形態](concepts/05-mikagami.webp)

`making/concepts/05-mikagami.webp` · 1536 × 1024 px  
参照画像　[01-first-peal](concepts/01-first-peal.webp)  
生成時のファイル名　`exec-dadec88f-0948-4ab0-b219-1ce3861bd028.png`

**脚が消えた理由と円の内側の空間を読めるか。** 腰の下の赤い二筒と背中の三本の支柱を残す。背面の金の三角に水色の点を足し、環全体に被弾判定があるように見せない。

<details>
<summary>生成プロンプト全文（05）</summary>

```text
Use case: stylized-concept. A wide 3:2 Japanese animation mechanical design plate on a clean warm unprinted ivory paper background. Reference 1 is the original game's hero, use as exact part and color reference. Crisp inked hard surface contours with fine bevel highlights, hand-painted cel shadows in muted indigo, saturated vermilion enamel, patinated jade, ivory, black wing tips and polished brass. Economical panel lines, blocky iconic shapes, elegant engineered hinges. Entire silhouettes clearly separated with breathing room on all sides, neutral studio light, gentle contact shadows. No text, symbols except the turquoise triangle emblem, captions, numbers, scenery, borders, arrows, pilot, watermark or logo.
Exactly TWO full views of the same radically transformed combined SPACE mode, a striking floating orbital archer mecha. Compact legless, royal and strange, silhouette is a great jade circle with a small humanoid upper body suspended in its center like the hand of a clock. The huge halo of exactly THREE disconnected thick green jade curved mechanical rails is the dominant body this time, surrounds the entire machine. Indigo masked face with turquoise slit visor and U tuning-fork crown, slim jade breastplate bearing the actual gold bell with cyan hollow triangle. Two slim ivory elongated mechanical wing-arms, layered black tipped feathers pointing forward like paired laser bows, no hands. Lower body ends in twin downward vermilion bell thrusters with thick brass lips instead of legs. Back is a gimballed gold triangle on indigo pivot spokes. 
Left: front three-quarter view, poised aiming. Right: direct rear chase view of the same spacecraft hovering in neutral pose, shoulder blades and two red thrusters visible. Avoid standing poses, no feet, no human pilot. Both circular silhouettes fully in frame.
```

</details>

### [06　始発の来ない橋｜ヤライ](concepts/06-breakwater.webp)

`making/concepts/06-breakwater.webp` · 1672 × 941 px  
参照画像　[03-todoroki](concepts/03-todoroki.webp)  
生成時のファイル名　`exec-ff735f94-aaac-451b-90f1-75e2fb8f5cb7.png`

**低い視点で回避路と攻める場所が同時に見えるか。** レールを門の奥の消失点へ伸ばし、爪の関節をその左右に置く。生成画では右の安全地帯が曖昧。ゲームでは安全側の波と路面反射を明確に途切れさせる。

<details>
<summary>生成プロンプト全文（06）</summary>

```text
Use case: stylized-concept. Single WIDE 16:9 cinematic gameplay composition study for an original third-person forward 3D action shooter. Camera directly BEHIND the small playable machine at bottom of frame looking into depth at an enormous approaching boss, vanishing point near center. Input 1 is the player's exact model reference, use ONLY its REAR view once. Show whole player, its BACK to us; leave central aiming area clear, generous distance to boss. No HUD, no cockpit, no typography, no logos, no split screen. Exquisitely hand painted Japanese animated film background, bold fine ink contours, sculpted cel shaded machinery, bright edges on dark masses, very clear large forms. Villain design language is black obsidian porcelain, fractured bone-white armor, hot magenta glowing DIAMOND cores.
GROUND. Strong one point perspective of an evacuated elevated coastal rail causeway, Japanese harbor cranes to left, breakers and fishing boats to right, dark mountains far behind. Amber pre-dawn shafts under an ominous storm. Camera racing two meters above the tracks behind the player's red bell-fisted robot skating on its white armored legs, feet in contact throwing long golden sparks, little white wings, jade arcs and cyan triangle on its back. Robot in lower left third about 30% of frame height. In the middle distance an immense industrial black crab with an entire gothic floodgate on its carapace straddles both rails. Its two heavy jointed armored claws pin the bridge on either side, a brilliant magenta diamond on each hinge, deep open arch in the middle. One bright pink low shockwave slices across the road with a conspicuous gap on right. A golden circular pressure wave punches up spray near its left claw. Sense of crushing weight, extreme parallax, a readable dry running path.
```

</details>

### [07　雲に架かる海｜タマユラ](concepts/07-cloudsea.webp)

`making/concepts/07-cloudsea.webp` · 1672 × 941 px  
参照画像　[04-tsubame](concepts/04-tsubame.webp)  
生成時のファイル名　`exec-d542d28b-9030-494c-9f04-fd0b0fcd0c3a.png`

**曲がる白煙を主役にしながら次の照準が読めるか。** 左右から巻き上がる航跡と中央の青い余白を採用。腹の三鐘が並んでから振り子の時間差をつけ、攻め時を作る。

<details>
<summary>生成プロンプト全文（07）</summary>

```text
Use case: stylized-concept. Single WIDE 16:9 cinematic gameplay composition study for an original third-person forward 3D action shooter. Camera directly BEHIND the small playable machine at bottom of frame looking into depth at an enormous approaching boss, vanishing point near center. Input 1 is the player's exact model reference, use ONLY its REAR view once. Show whole player, its BACK to us; leave central aiming area clear, generous distance to boss. No HUD, no cockpit, no typography, no logos, no split screen. Exquisitely hand painted Japanese animated film background, bold fine ink contours, sculpted cel shaded machinery, bright edges on dark masses, very clear large forms. Villain design language is black obsidian porcelain, fractured bone-white armor, hot magenta glowing DIAMOND cores.
EARTH SKY. Dive into a breathtaking canyon between towering sunlit white summer cumulus over turquoise ocean and tiny green Japanese islands, bright cerulean noon upper sky. Tilt horizon slightly. Near bottom center a tiny banking ivory swallow fighter about ONE QUARTER frame width with red twin flared brass engines glowing blue, black wing tips, three jade wing inserts, seen from the rear. Joyful speed. From its wingtips a virtuoso choreography of homing missiles: two distinct fans of thin curling WHITE smoke ribbons separate, spiral high along the outer margins and sharply turn inward toward several black shard escorts with amber contact sparks. Keep center blue and uncluttered. Ahead top middle, a colossal black manta-ray cathedral glider lifting out of clouds, upswept fins and three suspended porcelain pendulum bells below its belly each with a pink diamond eye. Cloud shadows give altitude. Avoid space, stars, red sunset, sea-level flight or a humanoid.
```

</details>

### [08　午前五時五十九分の軌道｜ムミョウ](concepts/08-totality.webp)

`making/concepts/08-totality.webp` · 1672 × 941 px  
参照画像　[05-mikagami](concepts/05-mikagami.webp)  
生成時のファイル名　`exec-3f8bab02-02be-4c35-bbf9-7173c6021c41.png`

**真空で遠近と射線をどう見せるか。** 右下の地球、三面の白磁、交点の輝度差を採用。絵で二つに見える中継点は、実際には三つの鏡が重ならない角度に配置し、飾りの宝石は暗く抑える。

<details>
<summary>生成プロンプト全文（08）</summary>

```text
Use case: stylized-concept. Single WIDE 16:9 cinematic gameplay composition study for an original third-person forward 3D action shooter. Camera directly BEHIND the small playable machine at bottom of frame looking into depth at an enormous approaching boss, vanishing point near center. Input 1 is the player's exact model reference, use ONLY its REAR view once. Show whole player, its BACK to us; leave central aiming area clear, generous distance to boss. No HUD, no cockpit, no typography, no logos, no split screen. Exquisitely hand painted Japanese animated film background, bold fine ink contours, sculpted cel shaded machinery, bright edges on dark masses, very clear large forms. Villain design language is black obsidian porcelain, fractured bone-white armor, hot magenta glowing DIAMOND cores.
ORBIT. Deep black-blue negative space, pin stars, slivers of shattered white porcelain floating at different depths. A thin curved electric blue Earth limb far down the right edge with a few amber city lights. In the lower left foreground, hovering sideways, the small player about a quarter frame height, jade halo encircling a winged legless red torso, golden triangular back brace and twin bell thrusters, seen directly from behind. Three ruler-straight cyan beams fan outward from its jade ring then reflect off tiny jade prisms and converge at one weak point. Facing us in the distance slightly right of center: the final boss is an astronomical black sun swallowing dawn, its edge a razor white-gold corona. It is held by three vast mechanical gothic clock hands tipped with cracked white porcelain masks, each inset with one brilliant magenta diamond. One arm breaks into a spray of ceramic plates along a glowing gold fissure as the beams strike. One gossamer violet sweeping arc in front of the eclipse. Monumental, hushed, beautiful. No clouds in space, no smoke, no clock numbers.
```

</details>

### [09　合体の中間姿勢｜轟から燕へ](concepts/09-relay.webp)

`making/concepts/09-relay.webp` · 1672 × 941 px  
参照画像　[03-todoroki](concepts/03-todoroki.webp) → [04-tsubame](concepts/04-tsubame.webp) → [02-three-voices](concepts/02-three-voices.webp)  
生成時のファイル名　`exec-290f31f2-86f2-46f1-a080-9a14a9f9057b.png`

**一枚の絵で変形前後を想像できるか。** 機首の展開、尾筒の後退、鐘筒が接続する直前の隙間をアニメーションの中間姿勢にする。カメラが背後でも見えるように、弧は上、筒は外側に逃がす。

<details>
<summary>生成プロンプト全文（09）</summary>

```text
Use case: stylized-concept. Widescreen 16:9 anime film transformation keyframe, single uninterrupted scene. Input 1 is the ground mecha before the change; input 2 is the aircraft after the change; input 3 shows the parts. Draw ONLY THE MOMENT HALFWAY BETWEEN THEM, like a spectacular exploded mechanical illustration in motion. NOT a lineup of complete machines. 
Camera slightly above and to the side. From lower left toward upper right a single forward-flying hero caught in the act of recombination, above the lip of a giant broken seawall, open blue sky ahead. ONE red torso tilted almost horizontal, the central engraved brass bell with its turquoise triangle is the pivot and stays visible. Head retracting, the pointy ivory cockpit unfolding and jutting out ahead to the right, the paired long ivory leg pods scissoring back to the left into a tail. Broad ivory mechanical black-tipped feather wings snap straight out on brass spars. The two big red and gold bell gauntlets now detached in mid-air with fists retracted, arcing backwards along parallel glowing amber trails toward engine sockets at the rear. Three disjoint jade semicircular sections of the old halo fly in formation rotating almost flat towards the wing roots. Brief blue electrical latches across the gaps. Machinery motion organized and highly legible, clear little spaces between components, strong diagonal momentum, dark ink contours, cel shading, streaks of light, luminous ocean spray. No extra machine, no ghost duplicate, no text, no border, no arrow.
```

</details>

### [10　天鐘一打・夜明け｜最終撃破](concepts/10-daybreak.webp)

`making/concepts/10-daybreak.webp` · 1672 × 941 px  
参照画像　[01-first-peal](concepts/01-first-peal.webp) → [08-totality](concepts/08-totality.webp)  
生成時のファイル名　`exec-2c229359-d6d2-4b37-92dc-88193e558c54.png`

**最後の一撃が世界の変化に直結して見えるか。** 拳が黒い円に接する小さな一点から順に輪を広げ、ひびの内側だけに地上の朝を映す。横からのこの構図は操作終了後に限定する。

<details>
<summary>生成プロンプト全文（10）</summary>

```text
Use case: stylized-concept. Ultra-wide 16:9 climactic finishing move illustration for an original anime game. Reference 1 is the exact design of the player's red humanoid robot. Reference 2 is the enemy eclipse and its porcelain faces. Compose a NEW dynamic side three-quarter cinematic insert, this is the instant of impact, NOT a rear gameplay view. At left, hero lunges from the left towards the right, face in determined profile, ivory wings spread, upright gold U crest, one enormous red lacquer bell gauntlet leading, other fist pulled back against its chest. Its leading dark metal knuckles physically touch a single black solar disk on the right like striking a giant gong. A tiny pinpoint of pure white at contact opens spectacular concentric rings of sunlit gold radiating across the black surface; a hairline turquoise triangular fracture spreads over it, then brilliant warm sunrise pours through cracks. Splinters of ceramic mask hang weightless near the edges. Three immense jade arc segments in a circle aligned behind its striking arm. In the distance below, very thin blue curve of the Earth with a line of lights flickering on along its shore. Ruthless graphic simplicity, theatrical black negative space, intense chiaroscuro, copper sunlight and cyan afterimage, bold ink dry brush impact marks and lush traditional cel animation. Make the silhouette and physical punch unmistakable. No letters, no UI, no human, no duplicate, no other robot.
```

</details>
