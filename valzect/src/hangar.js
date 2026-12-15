import './style.css'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildRig, modes } from './rig.js'
import { studio } from './stage.js'
import { wake, setTrack, sound } from './audio.js'

const $ = (id) => document.getElementById(id)
const { scene, camera, renderer, lighting, resize, draw, contact } = studio($('view'))
const controls = new OrbitControls(camera, $('view'))
controls.enableDamping = true
controls.minDistance = 2
controls.maxDistance = 100
controls.autoRotateSpeed = 1.35
controls.maxPolarAngle = Math.PI * 0.995
const { root, seek } = buildRig()
scene.add(root)
root.traverse((o) => {
  if (o.isMesh) {
    o.castShadow = true
    o.receiveShadow = true
  }
})
const label = ['レイヴ', 'スキュラ', 'アストレア', '分離３機']
let from = 'rave',
  to = 'scylla',
  phase = 0,
  playing = false,
  last = 0,
  stats,
  frames = 0,
  dir = 1
let manual = false,
  pending = null
const capture = new URLSearchParams(location.search).has('capture')
if (!capture) {
  const startAudio = () => {
    setTrack('title')
    wake()
  }
  window.addEventListener('pointerdown', startAudio, { capture: true })
  window.addEventListener('keydown', startAudio, { capture: true })
}
const buttons = (id, names, action) =>
  names.map((html, i) => {
    const b = document.createElement('button')
    b.innerHTML = html
    b.onclick = () => action(i)
    $(id).append(b)
    return b
  })
const forms = buttons(
  'forms',
  modes.map((m, i) => '<strong>' + m.toUpperCase() + '</strong>' + label[i]),
  (i) => choose(modes[i]),
)
const lights = buttons('lights', ['スタジオ', '夕海', '雲海', '軌道'], (i) => {
  lighting(i)
  lights.forEach((el, j) => el.setAttribute('aria-pressed', j === i))
})
lights[0].click()
;['#B7D9FF', '#FF9666', '#fff', '#7E86FF'].forEach((c, i) => lights[i].style.setProperty('--dot', c))
function frame(az, el, dist, y, z = 0) {
  controls.target.set(0, y, z)
  camera.position
    .setFromSphericalCoords(dist, ((90 - el) * Math.PI) / 180, (az * Math.PI) / 180)
    .add(controls.target)
  controls.update()
}
function auto() {
  const mix = (m) => T.MathUtils.lerp(+(from === m), +(to === m), phase)
  const a = mix('scylla'),
    s = mix('astraea'),
    d = mix('split')
  const mobile = innerWidth <= 850 && innerHeight > innerWidth
  const extra = mobile
    ? Math.max(1.28, (0.592 + 0.65 * a + 0.372 * s + 0.594 * d) / camera.aspect)
    : Math.max(1, 1.36 / camera.aspect)
  const launch = Math.sin(Math.PI * phase) * (a > 0 || d > 0 ? 1 : 0)
  const dist = (27.55 + 0.5 * a + 4 * s + 2 * d + 3.96 * launch) * extra
  frame(
    -23 - 13 * a + 20 * d,
    7 + 22 * a + 12 * d,
    dist,
    4.185 - 1.26 * a + 0.86 * s - 0.67 * d + 1.64 * launch - (mobile ? 0.046 * dist : 0),
  )
}
function apply() {
  seek(from, to, phase)
  renderer.shadowMap.needsUpdate = true
  contact.forEach(
    (q) =>
      (q.material.uniforms.power.value =
        0.9 *
        (from === 'rave' ? Math.max(0, 1 - phase * 8) : to === 'rave' ? Math.max(0, 8 * phase - 7) : 0)),
  )
  $('time').value = phase * 1000
  $('caption').textContent = from.toUpperCase() + '　→　' + to.toUpperCase()
  document.querySelector('output').textContent = String(Math.round(phase * 100)).padStart(3, '0') + '%'
  forms.forEach((el, i) =>
    el.setAttribute(
      'aria-pressed',
      modes[i] === (phase === 0 ? from : phase === 1 ? to : dir === 1 ? to : from),
    ),
  )
  if (!manual) auto()
}
function seat() {
  if (!capture) sound('seat', modes.indexOf(phase === 1 ? to : from) % 3)
}
function run(value) {
  if (!capture && value && !playing) sound('shift')
  playing = value
  $('play').textContent = value ? 'Ⅱ　停止' : '▶　再生'
}
function choose(m) {
  pending = null
  const current = phase < 0.5 ? from : to
  if (phase > 0 && phase < 1 && m !== from && m !== to) {
    pending = m
    dir = phase < 0.5 ? -1 : 1
    run(true)
    return
  }
  if (phase > 0 && phase < 1 && (m === from || m === to)) {
    dir = m === from ? -1 : 1
  } else if (current === m) return
  else {
    from = current
    to = m
    phase = 0
    dir = 1
  }
  run(true)
}
$('play').onclick = () => {
  if (phase === 1) dir = -1
  if (phase === 0) dir = 1
  run(!playing)
}
$('time').oninput = (e) => {
  pending = null
  run(false)
  const previous = phase
  phase = +e.target.value / 1000
  if (!capture && phase !== previous) {
    if (previous === 0 || previous === 1) sound('shift')
    if (phase === 0 || phase === 1) seat()
  }
  apply()
}
$('spin').onclick = () => {
  manual = true
  controls.autoRotate = !controls.autoRotate
  $('spin').classList.toggle('active', controls.autoRotate)
}
controls.addEventListener('start', () => {
  manual = true
})
$('reset').onclick = () => {
  controls.autoRotate = false
  $('spin').classList.remove('active')
  manual = false
  auto()
}
$('hide').onclick = () => {
  $('hud').hidden = true
  $('show').hidden = capture
}
$('show').onclick = () => {
  $('hud').hidden = false
  $('show').hidden = true
}
if (capture) $('hide').click()
window.onresize = () => {
  resize(innerWidth, innerHeight)
  apply()
}
window.onresize()
function tick(now) {
  const dt = Math.min(0.1, (now - last) * 0.001)
  last = now
  if (playing) {
    phase = T.MathUtils.clamp(phase + (dt * dir) / 2, 0, 1)
    if (phase === 1 || phase === 0) {
      run(false)
      seat()
    }
    apply()
    if (!playing && pending) choose(pending)
  }
  controls.update(dt)
  stats = draw()
  frames++
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
const gl = renderer.getContext(),
  debug = gl.getExtension('WEBGL_debug_renderer_info')
window.hangar = {
  shot(a, b, t, ...cam) {
    manual = true
    run(false)
    from = a
    to = b
    phase = t
    apply()
    frame(...cam)
  },
  get state() {
    return { from, to, phase, frames, ...stats }
  },
  gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unavailable',
}
