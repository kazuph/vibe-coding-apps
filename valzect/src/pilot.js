import './battle.css'
import { Game, forms, weapons, areas, names } from './game.js'
import { wake, settings, setTrack, setPaused, audioState, preloadAll } from './audio.js'
import { clamp, V } from './model.js'

const $ = (id) => document.getElementById(id),
  pad = (i) => ('0' + i).slice(-2)
const artwork = (i) => (i === 6 ? './art/prototype.webp' : './art/' + pad(i) + '.webp')
const notes = [
  [
    '垂直の海',
    '高架の足元を走る避難列車。プレイヤーが空へ上がるにつれて、守るべき車体が白い一本の線になっていく。',
  ],
  [
    '三機分離',
    '重装機ガルダイン、前進翼機ヴェイル、軌道機ヘキサード。三爪、翼軸、六基の反射面を変形の前後で追ってほしい。',
  ],
  [
    'レイヴ',
    'ヘルメットの天頂から顎までを1とした9.1頭身。大きな肩の下に隙間を空け、黒鋼の脊柱で上下の装甲をつないだ。',
  ],
  ['スキュラ', '初稿では翼が胴体に近すぎた。腰の刃を後方へ逃がしてから前へ開き、銀の切先に速度を集める。'],
  [
    'アストレア',
    '上下の翼を逆向きに開き、翼と腕の間に三対のビットが並ぶ。背面からも照射の準備が読める配置。',
  ],
  [
    '原点　アカツガネ',
    '初期案は釣鐘を胸に抱いた朱の勇者。再設計では鐘を菱形炉心に、丸い環を四翼に置き換え、三機を組み替える発想を残した。',
  ],
]
const bestKey = 'valzect.highscore'
function best(score = 0) {
  try {
    const hi = Math.max(Number(localStorage.getItem(bestKey)) || 0, score)
    if (score) localStorage.setItem(bestKey, String(hi))
    $('best').textContent = String(hi).padStart(7, '0')
    return hi
  } catch {
    return score
  }
}
best()
const upgrades = [
  [
    ['double', '二重捕捉', '一度に二つのロックを拾う'],
    ['auto', '迎撃反応', 'ジャスト回避で近くの敵に自動斉射'],
  ],
  [
    ['hold', '滞空延長', 'ビットと連携受付が2.4秒持続する'],
    ['return', '追撃爪', '三爪の衝撃波がもう一度響く'],
  ],
]
const canvas = $('world')
const g = new Game(canvas, screen)
setTrack('title')
const modal = $('modal'),
  contents = $('contents'),
  scene = $('scene'),
  keys = new Set()
const stick = { x: 0, y: 0 }
let paused = false,
  gamepad,
  prior = [],
  lastTime = performance.now(),
  sum = 0,
  frameTime = 0,
  frames = 0
function releaseAll() {
  keys.clear()
  stick.x = stick.y = 0
  g.move.set(0, 0)
  g.fire = g.held = false
  g.locks = []
  g.charge = 0
  $('stick').firstElementChild.style.transform = ''
}
function home() {
  modal.close()
  document.activeElement?.blur?.()
  paused = false
  setPaused(paused)
  releaseAll()
  g.clear()
  g.mode = 'home'
  setTrack('title')
  screen('home')
}
function start(n = 1, skip = false, boss = false) {
  if (![1, 2, 3].includes(n)) throw Error('stage must be 1, 2 or 3')
  modal.close()
  document.activeElement?.blur?.()
  paused = false
  setPaused(paused)
  releaseAll()
  g.reset(n, skip ? 'play' : 'intro')
  screen(g.mode)
  if (boss) g.bossNow()
}
function skip() {
  if (['launch', 'intro'].includes(g.mode)) {
    g.startFight()
    screen('play')
  }
}
function choose(i) {
  if (g.mode !== 'upgrade') return
  g.upgrades.push(upgrades[g.k][i][0])
  g.hp = Math.min(3, g.hp + 1)
  g.cut('rise')
}
const takesGameInput = (mode) => ['intro', 'launch', 'play'].includes(mode)
function screen(mode) {
  $('home').hidden = mode !== 'home'
  canvas.hidden = mode === 'home'
  // dialog.close() synchronously restores the opener. Transfer focus before
  // the next key event, even when the browser has not laid out [hidden] yet.
  if (takesGameInput(mode)) canvas.focus({ preventScroll: true })
  $('hud').hidden = mode !== 'play'
  $('pause').hidden = mode !== 'play'
  $('navHome').hidden = mode === 'home'
  scene.hidden = ['play', 'home'].includes(mode)
  scene.className = ''
  scene.innerHTML = ''
  scene.onclick = null
  const panel = (head, title, inside) =>
    (scene.innerHTML =
      '<div class="panel"><small>' + head + '</small><h2>' + title + '</h2>' + inside + '</div>')
  if (['intro', 'launch', 'victory', 'ending', 'rise'].includes(mode)) {
    scene.className = 'cinema ' + mode
    scene.onclick = skip
    if (mode === 'intro') {
      scene.innerHTML =
        '<div class="intro" style="background-image:linear-gradient(0deg,#070c20fa,transparent 85%),url(' +
        artwork(g.k + 3) +
        ')"><small>GRAVITY FAULT　 /　 STAGE ' +
        pad(g.k + 1) +
        '</small><h2>' +
        areas[g.k] +
        '</h2><p>' +
        [
          '海が立ち上がる。最後の避難列車を守れ。',
          '逆さの海を曳く戦艦を止めろ。',
          '重力の向きを取り戻せ。',
        ][g.k] +
        '</p><small>SKIP　▶</small></div>'
    } else {
      const texts = {
        launch: 'ガルダイン　×　ヴェイル　×　ヘキサード',
        victory: '部位制圧　／　' + names[g.k],
        rise: g.k ? '大気圏離脱' : '雲海へ',
        ending: '天墜反転・ヴァルゼクト',
      }
      scene.innerHTML =
        '<div><h2>' + texts[mode] + '</h2>' + (mode === 'launch' ? '合体　／　SKIP ▶' : '') + '</div>'
    }
  }
  if (mode === 'upgrade') {
    panel(
      'STAGE ' + pad(g.k + 1) + '　/　CLEAR',
      '次の戦場へ、機体を強化',
      upgrades[g.k]
        .map(
          (a, i) =>
            '<button class="upgrade" data-up="' +
            i +
            '">' +
            (i + 1) +
            '　' +
            a[1] +
            '　｜　' +
            a[2] +
            '</button>',
        )
        .join('') +
        '<p>外装を一枚修復　／　選択して次の戦場へ</p><button id="tohome">タイトルへ</button>',
    )
    scene.querySelectorAll('[data-up]').forEach(
      (b) =>
        (b.onclick = (e) => {
          e.stopPropagation()
          choose(+b.dataset.up)
        }),
    )
    $('tohome').onclick = (e) => {
      e.stopPropagation()
      home()
    }
  }
  if (['clear', 'dead'].includes(mode)) {
    const clear = mode === 'clear'
    best(g.score)
    panel(
      clear ? 'GRAVITY RESTORED' : 'SORTIE FAILED',
      clear ? '海が、雨になって帰る。' : '外装、限界。',
      results(clear) +
        '<button class="primary" id="again">' +
        (clear ? '初めからもう一度出撃' : 'この戦場から続ける') +
        '</button>' +
        (clear ? '' : '<button id="restart">初めから出撃</button>') +
        '<button id="tohome">タイトルへ</button>',
    )
    $('again').onclick = (e) => {
      e.stopPropagation()
      retry()
    }
    if (!clear)
      $('restart').onclick = (e) => {
        e.stopPropagation()
        start(1)
      }
    $('tohome').onclick = (e) => {
      e.stopPropagation()
      home()
    }
  }
  if (mode === 'rain') {
    scene.className = 'cinema rain'
    scene.innerHTML = '<div><h2>地面は、こっちだ。</h2>GRAVITY　 /　 RESTORED</div>'
  }
}
function results(clear) {
  const { peak, seconds, echoes, just } = g.run
  const time =
    pad(Math.floor(seconds / 60)) +
    ':' +
    pad(Math.floor(seconds) % 60) +
    '.' +
    (Math.floor(seconds * 10) % 10)
  const rows = [
    ['撃破', g.comboCount],
    ['最大 CHAIN', peak],
    ['断層継起', echoes],
    ['ジャスト回避', just],
    ['戦闘時間', time],
  ]
  return `<div class="grade"><div><small>SCORE</small><b>${g.score.toLocaleString()}</b></div>${clear ? '<div><small>RANK</small><strong id="rank">' + g.rank + '</strong></div>' : ''}</div>
 <div class="records">${rows.map(([name, value]) => '<div>' + name + '<b>' + value + '</b></div>').join('')}</div>`
}
function retry() {
  if (g.mode === 'clear') {
    start()
    return
  }
  g.hp = 3
  g.bombs = 2
  g.gauge = 0
  g.resetRun()
  g.reset(g.k + 1, 'intro', true)
  screen('intro')
}
function openPanel(label, title, inner) {
  paused = g.mode !== 'home'
  setPaused(paused)
  releaseAll()
  contents.innerHTML = '<small>' + label + '</small><h2>' + title + '</h2>' + inner
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function gallery(i) {
  if (i === undefined) {
    openPanel(
      'MAKING　 /　 ART GALLERY',
      '制作画廊',
      '<div class="gallery">' +
        notes
          .map(
            ([name], j) =>
              '<button class="thumb" data-index="' +
              j +
              '"><img src="' +
              artwork(j + 1) +
              '" alt=""><span>' +
              pad(j + 1) +
              '　' +
              name +
              '</span></button>',
          )
          .join('') +
        '</div>',
    )
    contents.querySelectorAll('.thumb').forEach((b) => (b.onclick = () => gallery(+b.dataset.index)))
  } else {
    openPanel(
      'MAKING　 /　 ' + pad(i + 1) + '　 OF　06',
      notes[i][0],
      '<img class="artwork" src="' +
        artwork(i + 1) +
        '" alt="' +
        notes[i][0] +
        '"><p>' +
        notes[i][1] +
        '</p><div class="arrows"><button id="prev">← 前へ</button><button id="grid">一覧</button><button id="next">次へ →</button></div>',
    )
    $('prev').onclick = () => gallery((i + notes.length - 1) % notes.length)
    $('next').onclick = () => gallery((i + 1) % notes.length)
    $('grid').onclick = () => gallery()
  }
}
function controls() {
  openPanel(
    'HOW TO PLAY',
    '操作ガイド',
    `<dl>
 <dt>移動・照準</dt><dd>WASD / マウス　｜　左右スティック</dd>
 <dt>プラズマ弾</dt><dd>左ボタン・J 長押し　｜　RT</dd>
 <dt>形態武装</dt><dd>右ボタン・K 溜めて離す　｜　LT</dd>
 <dt>レイヴ・スキュラ・アストレア</dt><dd>1・2・3　｜　X・Y・B</dd>
 <dt>回避「間」</dt><dd>Space・L　｜　A</dd>
 <dt>重力波 / 覚醒</dt><dd>Q / E　｜　LB / RB</dd>
 <dt>停止</dt><dd>Esc・P　｜　Start</dd></dl>
 <p>キーボードは J で自動照準、矢印キーで微調整。スマホは左のパッドで移動、右の「撃」「溜」で自動照準。画面を直接タッチして狙うこともできます。</p>
 <p>レイヴの三爪は正面装甲を貫通。スキュラは最大12ロック。アストレアの六つのビットは盾の裏へ回り込む。形態武装の直後に別の形態へ変わると「断層継起」が発動します。</p>
 <p>部位破壊や寸前の回避でゲージを3まで溜め、 E で覚醒。8秒の間に三形態の武装を当て、もう一度 E で必殺。ボスの外側の部位を壊すと中央核が露出する。</p>`,
  )
}
function select() {
  openPanel(
    'STAGE SELECT',
    '戦場選択',
    '<div class="cards">' +
      areas
        .map(
          (a, i) =>
            '<button class="card" data-stage="' +
            i +
            '"><img src="' +
            artwork(i + 3) +
            '" alt=""><small>0' +
            (i + 1) +
            '　/　' +
            ['GROUND', 'SKY', 'ORBIT'][i] +
            '</small><span>' +
            a +
            '</span></button>',
        )
        .join('') +
      '</div><label><input type="checkbox" id="bossJump"> ボス戦から開始</label>',
  )
  contents
    .querySelectorAll('.card')
    .forEach(
      (b) => (b.onclick = () => start(+b.dataset.stage + 1, $('bossJump').checked, $('bossJump').checked)),
    )
}
function config() {
  const playing = g.mode !== 'home'
  openPanel(
    'SYSTEM　 /　 VALZECT',
    playing ? '一時停止' : '設定',
    '<label>音量 <input id="volume" type="range" min="0" max="1" step=".01" value="' +
      settings().volume +
      '"></label><label><input type="checkbox" id="quiet"> ミュート</label><label><input id="reduce" type="checkbox"> 揺れ・閃光を軽減</label><button id="guide">操作ガイド</button><button id="gallery">制作画廊</button>' +
      (playing ? '<button id="quit">タイトルへ</button><button id="continue">再開</button>' : ''),
  )
  $('quiet').checked = settings().mute
  $('reduce').checked = g.reduced
  $('quiet').onchange = mute
  $('volume').oninput = (e) => settings(+e.target.value)
  $('reduce').onchange = (e) => (g.reduced = e.target.checked)
  $('gallery').onclick = () => gallery()
  $('guide').onclick = controls
  if (playing) {
    $('quit').onclick = home
    $('continue').onclick = () => modal.close()
  }
}
function mute() {
  $('mute').textContent = settings(undefined, !settings().mute).mute ? '音 OFF' : '音 ON'
}
$('navHome').onclick = home
$('mute').onclick = mute
$('config').onclick = $('pause').onclick = config
$('art').onclick = () => gallery()
$('select').onclick = select
$('controls').onclick = controls
$('launch').onclick = () => start()
$('close').onclick = () => modal.close()
modal.onclose = () => {
  // A queued close from stage selection must not release new gameplay input.
  if (modal.open || !paused) return
  paused = false
  setPaused(paused)
  if (takesGameInput(g.mode)) canvas.focus({ preventScroll: true })
}
modal.onclick = (e) => {
  if (e.target === modal) modal.close()
}
function press(key) {
  if (key === 'Escape' || key === 'KeyP') {
    if (modal.open) modal.close()
    else config()
    return
  }
  if (modal.open || keys.has(key)) return
  if (g.mode === 'home') {
    if (['Enter', 'Space'].includes(key)) start()
    return
  }
  if (g.mode === 'upgrade') {
    if (['Digit1', 'Digit2'].includes(key)) choose(+key.at(-1) - 1)
    return
  }
  if (g.mode === 'clear' || g.mode === 'dead') {
    if (key === 'Enter') retry()
    return
  }
  if (g.mode !== 'play') {
    if (['Enter', 'Space', 'KeyJ'].includes(key)) skip()
    return
  }
  keys.add(key)
  if (/^Digit[123]$/.test(key)) g.change(+key.at(-1) - 1)
  if (key === 'Space' || key === 'KeyL') g.dodge()
  if (key === 'KeyQ') g.bomb()
  if (key === 'KeyE') g.awaken()
  if (key === 'KeyK' || key === 'AltFire') g.hold()
  if ((key === 'KeyJ' || key === 'Fire') && !g.shot && !g.special) g.gun()
}
function release(key) {
  keys.delete(key)
  if ((key === 'KeyK' || key === 'AltFire') && !keys.has('KeyK') && !keys.has('AltFire')) g.release()
}
window.addEventListener('keydown', (e) => {
  if (modal.open && e.code !== 'Escape') return
  if (e.repeat || e.metaKey || e.ctrlKey) return
  if (e.code === 'Enter' && e.target.closest?.('#menu a')) return
  const activate = e.code === 'Space' || e.code === 'Enter'
  if (
    activate &&
    e.target instanceof HTMLButtonElement &&
    !e.target.closest('[hidden]') &&
    !takesGameInput(g.mode)
  )
    return
  if (activate || e.code === 'Escape') e.preventDefault()
  wake()
  if (['KeyJ', 'KeyK'].includes(e.code)) g.auto = true
  press(e.code)
})
window.addEventListener('keyup', (e) => release(e.code))
window.addEventListener('pointerdown', wake, { capture: true })
window.addEventListener('contextmenu', (e) => e.preventDefault())
function aim(e) {
  if (g.mode !== 'play' || modal.open) return
  g.auto = false
  g.aim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
}
// Mouse button chords emit just one pointerdown. Track both switches independently.
canvas.onmousedown = (e) => {
  if (e.button !== 0 && e.button !== 2) return
  aim(e)
  press(e.button === 2 ? 'AltFire' : 'Fire')
}
window.addEventListener('mouseup', (e) => release(e.button === 2 ? 'AltFire' : 'Fire'))
canvas.onpointerdown = (e) => {
  if (e.pointerType === 'mouse') return
  e.preventDefault()
  aim(e)
  press('Fire')
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (e.pointerType === 'mouse' || e.buttons) aim(e)
}
canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (e.pointerType !== 'mouse') release('Fire')
}
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    e.preventDefault()
    g.auto = true
    b.setPointerCapture(e.pointerId)
    press(b.dataset.key)
  }
  b.onlostpointercapture = () => release(b.dataset.key)
}
function drag(e) {
  const r = $('stick').getBoundingClientRect(),
    x = ((e.clientX - r.left - r.width * 0.5) / r.width) * 2,
    y = ((e.clientY - r.top - r.height * 0.5) / r.height) * 2
  const d = Math.max(1, Math.hypot(x, y))
  stick.x = x / d
  stick.y = -y / d
  $('stick').firstElementChild.style.transform = 'translate(' + (x / d) * 60 + '%,' + (y / d) * 60 + '%)'
}
$('stick').onpointerdown = (e) => {
  $('stick').setPointerCapture(e.pointerId)
  drag(e)
}
$('stick').onpointermove = (e) => {
  if ($('stick').hasPointerCapture(e.pointerId)) drag(e)
}
$('stick').onlostpointercapture = () => {
  stick.x = stick.y = 0
  $('stick').firstElementChild.style.transform = ''
}
function controlsTick(dt) {
  gamepad = Array.from(navigator.getGamepads?.() || []).find(Boolean)
  g.pad = gamepad
  const axis = (i) => (Math.abs(gamepad?.axes[i] || 0) > 0.16 ? gamepad.axes[i] : 0)
  const buttons = ['Space', 'Digit3', 'Digit1', 'Digit2', 'KeyQ', 'KeyE', 'AltFire', 'Fire', null, 'Escape']
  buttons.forEach((k, i) => {
    const down = !!gamepad?.buttons[i]?.pressed
    if (k && down && !prior[i]) {
      if ((i === 6 || i === 7) && !axis(2) && !axis(3)) g.auto = true
      wake()
      press(
        g.mode === 'upgrade' && i === 0
          ? 'Digit1'
          : g.mode === 'upgrade' && i === 1
            ? 'Digit2'
            : ['dead', 'clear'].includes(g.mode) && i === 0
              ? 'Enter'
              : k,
      )
    }
    if (k && !down && prior[i]) release(k)
    prior[i] = down
  })
  if (paused || g.mode !== 'play') return
  const key = (k) => Number(keys.has(k))
  g.move
    .set(key('KeyD') - key('KeyA') + stick.x + axis(0), key('KeyW') - key('KeyS') + stick.y - axis(1))
    .clampLength(0, 1)
  const x = key('ArrowRight') - key('ArrowLeft') + axis(2),
    y = key('ArrowUp') - key('ArrowDown') - axis(3)
  if (x || y) {
    g.auto = false
    g.aim.set(clamp(g.aim.x + x * dt * 1.45, -1, 1), clamp(g.aim.y + y * dt * 1.45, -1, 1))
  }
  g.fire = keys.has('Fire') || keys.has('KeyJ')
}
window.addEventListener('resize', () => {
  g.resize()
  if (g.mode !== 'home') g.draw()
})
window.addEventListener('blur', releaseAll)
document.onvisibilitychange = () => {
  lastTime = performance.now()
  if (document.hidden && g.mode === 'play' && !modal.open) config()
}

function text(id, s) {
  if ($(id).textContent !== s) $(id).textContent = s
}
function html(id, s) {
  const o = $(id)
  if (o.lastHTML !== s) {
    o.innerHTML = s
    o.lastHTML = s
  }
}
function hud() {
  text('area', pad(g.k + 1) + '　' + ['直立する海の高架', '重力断層の雲海', '断層冠'][g.k])
  text('points', String(g.score).padStart(7, '0'))
  text('form', ['RAVE', 'SCYLLA', 'ASTRAEA'][g.form])
  text('chain', g.combo >= 2 ? g.combo + ' CHAIN' : '')
  $('hud').classList.toggle('reduced', g.reduced)
  text(
    'weapon',
    weapons[g.form] +
      (g.form === 1 ? '　' + g.locks.length + ' / 12' : '　' + (g.held ? '充填中' : 'READY')),
  )
  $('charge').firstElementChild.style.width = (g.form === 1 ? g.locks.length / 12 : g.charge) * 100 + '%'
  text('armor', '◆'.repeat(g.hp) + '◇'.repeat(3 - g.hp) + '　重力波 × ' + g.bombs)
  text(
    'combo',
    (g.res ? '継起　' + g.res.t.toFixed(1) + ' s　変形！\n' : '') +
      (g.drive
        ? '覚醒　' +
          g.drive.toFixed(1) +
          ' s\n' +
          (g.played.size === 3 ? '必殺　E' : forms.map((f, i) => (g.played.has(i) ? '◆' : f)).join('　'))
        : g.gauge === 3
          ? '覚醒　E'
          : '△　' + g.gauge + ' / 3'),
  )
  const aim = $('reticle')
  aim.style.left = (g.aim.x + 1) * 50 + '%'
  aim.style.top = (1 - g.aim.y) * 50 + '%'
  aim.classList.toggle('hit', g.hit > 0)
  aim.classList.toggle('echo', !!g.res)
  if (g.res) aim.style.setProperty('--arc', (360 * g.res.t) / g.res.duration + 'deg')
  html('notice', g.msg ? g.msg.head + '<small>' + g.msg.sub + '</small>' : '')
  $('flash').style.background = g.slow ? '#3096df33' : 'rgba(255,185,95,' + (g.reduced ? 0 : g.flash) + ')'
  let markers = ''
  if (g.incoming || g.warnings.some((w) => w.t < 0.64 && g.hazard(w))) {
    const v = g.project(g.pos)
    markers =
      '<b class="danger" style="left:' + (v.x + 1) * 50 + '%;top:' + ((1 - v.y) * 50 - 12) + '%">! 回避</b>'
  }
  for (const a of new Set(g.locks)) {
    if (!a.hp) continue
    const v = g.project(a.p)
    markers +=
      '<span class="lock" style="left:' +
      (1 + v.x) * 50 +
      '%;top:' +
      (1 - v.y) * 50 +
      '%">×' +
      g.locks.filter((t) => a === t).length +
      '</span>'
  }
  html('markers', markers)
  const focus = g.target(),
    marker = $('target')
  marker.hidden = !focus
  if (focus) {
    const v = g.project(focus.p)
    marker.style.left = (v.x + 1) * 50 + '%'
    marker.style.top = (1 - v.y) * 50 + '%'
    marker.dataset.kind = focus.kind || 'part'
    marker.textContent = focus.role || { shield: '盾', laser: '照射', interceptor: '' }[focus.kind]
  }
  if (g.locks.length) $('markers').style.setProperty('--track', ((g.time * 270) % 360) + 'deg')
  html(
    'boss',
    g.boss
      ? names[g.k] +
          '<div>' +
          g.boss.parts
            .map(
              (p) =>
                '<i class="' +
                (p.hp ? '' : 'broken') +
                '"><span style="width:' +
                (100 * p.hp) / p.max +
                '%"></span><b>' +
                p.role +
                (p.shield ? ' ◇' : !p.hp ? ' ×' : '') +
                '</b></i>',
            )
            .join('') +
          '</div>'
      : '',
  )
  document.querySelectorAll('.forms button').forEach((b, i) => b.classList.toggle('on', g.form === i))
}
function frame(now) {
  const elapsed = Math.max(0, (now - lastTime) / 1000),
    delta = Math.min(0.1, elapsed)
  lastTime = now
  controlsTick(delta)
  if (!paused && g.mode !== 'home' && !document.hidden) {
    sum += delta
    while (sum >= 1 / 60) {
      g.tick(1 / 60)
      sum -= 1 / 60
    }
    if (!['upgrade', 'dead', 'clear'].includes(g.mode)) g.draw()
    if (g.mode === 'play') hud()
    frameTime += elapsed
    frames++
    if (frameTime >= 1) {
      g.fps = Math.round(frames / frameTime)
      frames = frameTime = 0
    }
  }
  requestAnimationFrame(frame)
}
function state() {
  return {
    mode: paused ? 'pause' : g.mode,
    stage: g.k + 1,
    form: g.form,
    formName: forms[g.form],
    hp: g.hp,
    score: g.score,
    bombs: g.bombs,
    gauge: g.gauge,
    overdrive: g.drive,
    played: [...(g.played || [])],
    transition: g.shift,
    echo: g.lastEcho,
    resonance: g.res?.t || 0,
    locks: g.locks?.length,
    distinctLocks: new Set(g.locks).size,
    prisms: g.prisms?.length,
    slow: g.slow,
    position: g.pos.toArray(),
    velocity: g.vel.toArray(),
    wave: g.wave,
    enemies: g.foes.filter((a) => a.hp > 0).length,
    hostileShots: g.projectiles.filter((p) => p.hostile).length,
    types: g.live.map((a) => a.kind).filter(Boolean),
    warnings: (g.warnings || []).map((w) => w.kind),
    blocks: g.blocks,
    rays: g.rays,
    missiles: g.projectiles.filter((p) => p.ribbon).length,
    best: best(),
    bullets: g.projectiles?.length,
    upgrades: g.upgrades,
    invincible: g.god,
    boss: g.boss
      ? {
          name: names[g.k],
          parts: g.boss.parts.map((a) => ({
            role: a.role,
            hp: a.hp,
            max: a.max,
            shield: !!a.shield,
            position: a.p.toArray(),
          })),
        }
      : null,
    special: g.special,
    battleVisible: g.battleLayer.visible,
    finaleFx: g.finale.count,
    combatFx: g.fx.count,
    meteors: g.fx.meteorCount,
    timer: g.timer,
    fov: g.camera.fov,
    stats: { ...g.run, chain: g.combo, rank: g.rank },
    bolts: g.projectiles.filter((p) => p.bolt).length,
    gauntlet: !!g.fist.parent,
    charging: g.held,
    clock: g.time,
    fps: g.fps,
    renderedFrames: g.renderedFrames,
    drawCalls: g.renderer.info.render.calls,
    triangles: g.renderer.info.render.triangles,
    audio: audioState(),
    reduced: g.reduced,
  }
}
function debugEcho(from, to) {
  if (!forms[from] || !forms[to] || from === to) throw Error('Use different form IDs 0, 1, 2')
  if (g.mode !== 'play' || paused) start(1, true)
  g.held = false
  g.auto = true
  g.form = from
  g.shift = 0
  g.queue = null
  g.special = 0

  g.hold()
  g.charge = 1
  if (from === 1) for (let i = 0; i < 12; i++) g.lock()
  g.change(to)
}
window.__VALZECT_DEBUG__ = {
  state,
  getState: state,
  audio: () => audioState(),
  preloadAudio: () => preloadAll(),
  stage: (n = 1) => start(n, true),
  boss: (n = g.k + 1 || 1) => start(n, true, true),
  form: (n) => g.change(n),
  fill: () => {
    g.gauge = 3
    g.bombs = 2
    g.hp = 3
  },
  echo: debugEcho,
  invincible: (yes = true) => (g.god = yes),
  skip,
  home,
  fail: () => {
    g.hp = 0
    g.cut('dead')
  },
  choose,
  breakPart: (i) => {
    const a = g.boss?.parts[i]
    if (a) g.damage(a, 999, 3)
  },
  spawn: (kind = 'interceptor', x = 0, y = 4, z = -32) => {
    if (!['interceptor', 'shield', 'laser'].includes(kind)) throw Error('Unknown enemy')
    g.spawn(x, y, z, 40, kind)
  },
  dodgeTest: () => {
    g.cool = 0
    g.enemyShot({ p: g.pos.clone().add(V(0, 0, -3)) })
    g.dodge()
  },
  attack: () => {
    g.hold()
    g.charge = 1
    if (g.form === 1) for (let i = 0; i < 12; i++) g.lock()
    g.release()
  },
}
const args = new URLSearchParams(location.search)
if ([1, 2, 3].includes(+args.get('stage'))) start(+args.get('stage'), true, args.get('boss') === '1')
requestAnimationFrame(frame)
