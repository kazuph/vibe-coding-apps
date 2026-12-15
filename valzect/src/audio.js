// Gain, minimum interval (ms), and simultaneous voices per clip.
const clips = {
  gun: [0.42, 45, 4],
  hit: [0.5, 40, 5],
  bang: [0.9, 75, 5],
  detonate: [0.68, 45, 6],
  punch: [0.92, 90, 3],
  missile: [0.62, 50, 6],
  beam: [0.85, 90, 3],
  lock: [0.58, 25, 8],
  dodge: [0.72, 80, 2],
  shift: [0.8, 85, 3],
  seat: [0.88, 80, 3],
  echo: [0.85, 90, 3],
  special: [1, 140, 2],
  wind: [0.55, 300, 2],
  dawn: [0.9, 500, 1],
}
const sends = new Set(['punch', 'shift', 'seat', 'echo', 'special', 'dawn'])
const stages = ['stage1', 'stage2', 'stage3']
const tracks = ['title', ...stages, 'ending']
const fade = 0.75
const requests = new Map()
const buffers = { sfx: new Map(), bgm: new Map() }
const errors = new Set()
const voicesByKey = new Map()
let ctx, master, bgmBus, bgmFilter, sfxBus, echoBus, preload
let volume = 0.65, mute = false, paused = false, intensity = 1, awake = false
let track = null, loop = true, playing = null, lastSfx = null, sfxCount = 0

function gain(level, destination) {
  const node = ctx.createGain()
  node.gain.value = level
  node.connect(destination)
  return node
}

function bgmLevel() {
  return 0.52 * intensity * (paused ? 0.45 : 1)
}

function init() {
  if (ctx) return true
  if (!window.AudioContext) return false
  try {
    ctx = new AudioContext()
  } catch {
    return false
  }
  const compressor = ctx.createDynamicsCompressor()
  compressor.connect(ctx.destination)
  master = gain(mute ? 0 : volume, compressor)
  bgmFilter = ctx.createBiquadFilter()
  bgmFilter.type = 'lowpass'
  bgmFilter.frequency.value = paused ? 900 : 18000
  bgmFilter.connect(master)
  bgmBus = gain(bgmLevel(), bgmFilter)
  sfxBus = gain(0.95, master)

  // Two single taps keep the metallic tail short during rapid transformations.
  echoBus = ctx.createGain()
  echoBus.gain.value = 0.12
  for (const side of [-1, 1]) {
    const delay = ctx.createDelay()
    delay.delayTime.value = side < 0 ? 0.137 : 0.213
    const pan = ctx.createStereoPanner()
    pan.pan.value = side
    echoBus.connect(delay).connect(pan).connect(sfxBus)
  }
  return true
}

async function decode(kind, key) {
  try {
    const url = new URL(`./audio/${kind}/${key}.mp3`, document.baseURI).href
    const response = await fetch(url)
    if (!response.ok) throw new Error(String(response.status))
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    buffers[kind].set(key, buffer)
    return buffer
  } catch {
    errors.add(key)
    return null
  }
}

function load(kind, key) {
  const id = kind + '/' + key
  if (!requests.has(id)) requests.set(id, decode(kind, key))
  return requests.get(id)
}

async function loadLibrary() {
  // A stage jump can request a later track immediately, sharing the same promise.
  const first = track || 'title'
  await Promise.all([load('bgm', first), ...Object.keys(clips).map((key) => load('sfx', key))])
  for (const key of tracks) if (key !== first) await load('bgm', key)
}

export async function preloadAll() {
  if (!init()) return audioState()
  preload ??= loadLibrary()
  await preload
  return audioState()
}

export function wake() {
  if (!init()) return
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
  if (awake) return
  awake = true
  if (track) switchMusic(track)
  preloadAll()
}

export function settings(v = volume, m = mute) {
  volume = v
  mute = m
  if (master && arguments.length) master.gain.setTargetAtTime(mute ? 0 : volume, ctx.currentTime, 0.015)
  return { volume, mute }
}

export function setPaused(value) {
  if (paused === value) return
  paused = value
  if (!ctx) return
  bgmBus.gain.setTargetAtTime(bgmLevel(), ctx.currentTime, 0.075)
  bgmFilter.frequency.setTargetAtTime(paused ? 900 : 18000, ctx.currentTime, 0.075)
}

function pitch(key, n) {
  switch (key) {
    case 'lock':
      return 2 ** (Math.min(12, n) / 12)
    case 'detonate':
      return [0.92, 1, 1.08, 1.18, 1.28][n % 5]
    case 'seat':
      return [0.92, 1, 1.08][n % 3]
    case 'echo':
      return 0.94 + (Math.max(0, n) % 6) * 0.04
    case 'gun':
    case 'hit':
    case 'missile':
    case 'bang':
      return 0.95 + Math.random() * 0.1
    default:
      return 1
  }
}

export function sound(s, n = 0) {
  const buffer = buffers.sfx.get(s)
  // Late effects must not queue up and play over the next scene.
  if (!buffer || !awake || ctx.state !== 'running' || mute || !volume) return
  const [level, interval, limit] = clips[s]
  const now = ctx.currentTime
  if (!voicesByKey.has(s)) voicesByKey.set(s, { last: -Infinity, active: new Set() })
  const voices = voicesByKey.get(s)
  if (now - voices.last < interval / 1000) return
  voices.last = now
  const active = voices.active
  if (active.size >= limit) {
    // Keep the newest pitch of a lock sequence even if a sample has a long tail.
    const oldest = active.values().next().value
    active.delete(oldest)
    oldest.stop()
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.playbackRate.value = pitch(s, n)
  const out = gain(level, sfxBus)
  source.connect(out)
  if (sends.has(s)) out.connect(echoBus)
  source.onended = () => {
    active.delete(source)
    source.disconnect()
    out.disconnect()
  }
  active.add(source)
  source.start(now)
  lastSfx = s
  sfxCount++
}

async function switchMusic(key) {
  const buffer = await load('bgm', key)
  // Decodes may finish out of order, e.g. title -> launch -> title.
  if (key !== track || playing?.key === key) return
  const now = ctx.currentTime
  if (playing) {
    const { source, out, start } = playing
    // A second transition may interrupt the first linear fade-in.
    out.gain.cancelScheduledValues(now)
    out.gain.setValueAtTime(Math.min(1, (now - start) / fade), now)
    out.gain.linearRampToValueAtTime(0, now + fade)
    source.stop(now + fade)
    playing = null
  }
  if (!buffer) return
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = loop
  const out = gain(0, bgmBus)
  out.gain.setValueAtTime(0, now)
  out.gain.linearRampToValueAtTime(1, now + fade)
  source.connect(out)
  source.onended = () => {
    if (playing?.source === source) playing = null
    source.disconnect()
    out.disconnect()
  }
  playing = { key, source, out, start: now }
  source.start(now)
}

export function setTrack(key, opts = {}) {
  if (!tracks.includes(key)) return
  loop = key !== 'ending' && (opts.loop ?? true)
  if (playing?.key === key) playing.source.loop = loop
  if (key === track) return
  track = key
  setIntensity(1)
  if (awake) switchMusic(key)
}

function setIntensity(value) {
  if (value === intensity) return
  intensity = value
  if (bgmBus) bgmBus.gain.setTargetAtTime(bgmLevel(), ctx.currentTime, 0.2)
}

export function music(dt, stage, voices = 0, missing = 3) {
  if (track !== stages[stage]) setTrack(stages[stage])
  // The caller supplies remaining outer parts (3 out of combat, 2 on the first boss).
  const total = stage === 0 ? 2 : 3
  const progress = Math.max(0, 1 - missing / total)
  setIntensity(Math.min(1.15, 1 + (voices > 0 ? 0.09 : 0) + progress * 0.06))
}

export function audioState() {
  return {
    volume,
    mute,
    contextState: ctx?.state ?? 'idle',
    track,
    loadedSfx: buffers.sfx.size,
    totalSfx: Object.keys(clips).length,
    loadedBgm: buffers.bgm.size,
    totalBgm: tracks.length,
    lastSfx,
    sfxCount,
    errors: [...errors],
  }
}
