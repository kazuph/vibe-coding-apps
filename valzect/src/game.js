import * as T from 'three'
import {
  robot,
  gauntlet,
  group,
  mat,
  mesh,
  box,
  ball,
  V,
  cyan,
  gold,
  pink,
  clamp,
  PI,
  TAU,
} from './model.js'
import { environment } from './world.js'
import { studio } from './stage.js'
import { slipstream } from './speed.js'
import { effects, line } from './fx.js'
import { scout, titan, reflector } from './enemies.js'
import { sound, music, setTrack } from './audio.js'

export const forms = ['レイヴ', 'スキュラ', 'アストレア'],
  weapons = ['リッパー', 'スウォーム', 'ヘキサ・レイ']
export const areas = ['直立する海の高架', '重力断層の雲海', '断層冠']
export const names = ['重架脚 バスティオン', '逆潮艦 リヴァイア', '軌道中枢 断層冠']
const echoes = {
  '01': '裂爪流星',
  '02': '断面交差',
  10: '白刃降下',
  12: '白線一閃',
  20: '虚像裂爪',
  21: '六光追尾',
}
const sightTube = new T.CylinderGeometry(1, 1, 1, 6)
const ease = (x) => 1 - Math.exp(-x)
const side = [-1, 1]
const warningRing = new T.TorusGeometry(1, 0.045, 5, 42)
export class Game {
  constructor(canvas, notify) {
    this.stage = studio(canvas, true)
    this.renderer = this.stage.renderer
    this.scene = this.stage.scene
    this.camera = this.stage.camera
    this.rig = robot()
    this.scene.add(this.rig.root)
    this.env = environment(this.scene)
    this.slip = slipstream(this.scene)
    this.battleLayer = group(this.scene)
    this.fx = effects(this.battleLayer)
    this.cinema = group(this.scene)
    this.finale = effects(this.cinema)
    this.warhead = this.fx.glowAt(null, 0xff8614, 11)
    this.fist = gauntlet()
    this.flashes = new Map()
    this.run = { seconds: 0, peak: 0, echoes: 0, just: 0 }
    this.notify = notify
    this.reduced = false
    this.god = false
    this.fps = 0
    this.renderedFrames = 0
    this.mode = 'home'
    this.k = 0
    this.form = 0
    this.hp = 3
    this.gauge = 0
    this.bombs = 2
    this.score = 0
    this.foes = []
    this.aim = new T.Vector2(0, 0.06)
    this.auto = true
    this.move = new T.Vector2()
    this.pos = V()
    this.vel = V()
    this.titans = [0, 1, 2].map(titan)
    // Only the outer crown and exposed core survive into the final shot.
    // Share geometry with the boss, but never its combat transforms or flashes.
    const crown = this.titans[2]
    this.halo = group(this.cinema)
    this.halo.add(crown.body.clone(), crown.parts.at(-1).o.clone())
    this.halo.visible = false
    this.dynamic = group(this.battleLayer)
    this.projectiles = []
    this.prisms = []
    this.resize()
  }
  resize() {
    const w = innerWidth,
      h = innerHeight
    this.stage.resize(w, h)
    this.narrow = clamp(this.camera.aspect / 1.17, 0.42, 1)
  }
  resetRun() {
    this.comboCount = 0
    this.score = 0
    this.run = { seconds: 0, peak: 0, echoes: 0, just: 0 }
  }
  get rank() {
    if (this.run.peak >= 12 && this.run.echoes >= 3 && this.run.just >= 1) return 'S'
    return this.run.peak >= 8 || this.run.echoes >= 2 || this.run.just >= 2 ? 'A' : 'B'
  }
  updateFlashes(dt) {
    for (const [node, flash] of this.flashes) {
      flash.time -= dt
      if (flash.time > 0 && !this.reduced) continue
      node.material = flash.original
      this.flashes.delete(node)
    }
  }
  illuminate(obj) {
    if (this.reduced) return
    obj.traverse((m) => {
      if (!m.isMesh) return
      if (!this.flashes.has(m)) this.flashes.set(m, { original: m.material })
      this.flashes.get(m).time = 0.052
      m.material = mat(0xfff3db, false)
    })
  }
  clear() {
    this.updateFlashes(Infinity)
    this.finale.clear()
    this.halo.visible = false
    this.battleLayer.visible = true
    this.clearBattle()
    for (const b of this.titans) b.root.removeFromParent()
    this.boss = null
  }
  clearBattle() {
    for (const p of this.projectiles) p.ribbon?.stop()
    for (const trail of this.vapor || []) trail.stop()
    this.vapor = []
    this.fx.clear()
    this.dynamic.clear()
    this.foes = []
    this.projectiles = []
    this.warnings = []
    this.locks = []
    this.prisms = []
  }
  reset(stage = 1, mode = 'play', carry = false) {
    this.clear()
    if (!carry) {
      this.resetRun()
      this.upgrades = []
      this.hp = 3
      this.bombs = 2
      this.gauge = 0
      this.form = stage - 1
    }
    this.k = stage - 1
    if (mode === 'play') setTrack(`stage${stage}`)
    if (carry) this.form = this.k
    this.stage.lighting(stage)
    this.stage.scene.environmentIntensity = [1, 1.27, 1.07][this.k]
    this.lastImpact = null
    this.blocks = 0
    this.rays = 0
    this.guardHint = false
    this.mode = mode
    this.pos.set(0, this.k ? 0 : 2.45, 0)
    this.vel.set(0, 0, 0)
    this.move.set(0, 0)
    this.aim.set(0, 0.05)
    this.auto = true
    this.from = this.form
    this.shift = 0
    this.queue = null
    this.res = null
    this.reserved = null
    this.lastEcho = ''
    this.held = false
    this.fire = false
    this.charge = 0
    this.time = 0
    this.distance = 0
    this.wave = 0
    this.nextWave = 0.45
    this.drive = 0
    this.played = new Set()
    this.voices = new Set()
    this.shot = 0
    this.prismTime = 0
    this.lockTime = 0
    this.slow = 0
    this.freeze = 0
    this.hit = 0
    this.cool = 0
    this.dash = 0
    this.inv = 0.7
    this.knock = 0
    this.punch = 0
    this.flash = 0
    this.impactPulse = 0
    this.shake = 0
    this.combo = 0
    this.chainTTL = 0
    this.speed = 0
    this.breakSlow = 0
    this.cloud = 0
    this.nextCloud = 85
    this.breaks = 0
    this.wind = 0
    this.msg = null
    this.incoming = 0
    this.spawnIndex = 0
    this.repair = 0
    this.special = 0
    this.strike = null
    this.timer = 0
    this.bank = 0
    this.seq = 0
    this.cameraAt()
    this.draw()
  }
  say(head, sub = '', t = 1.35) {
    this.msg = { head, sub, t }
  }
  cut(mode) {
    if (mode === 'launch') setTrack(`stage${this.k + 1}`)
    if (mode === 'ending') setTrack('ending', { loop: false })
    // A missile hit may still be iterating the projectile list. Hide its entire
    // layer atomically before changing camera, then release it on the next tick.
    if (mode === 'ending' || mode === 'victory') {
      this.battleLayer.visible = false
      this.impact(1.8)
      this.speed = 0
      this.impactPulse = 0
      this.finale.clear()
      if (mode === 'victory') {
        const core = this.boss.parts.at(-1).p
        this.finale.explode(core, 3.5)
        this.finale.ring(core, gold, 21, 0.85)
        this.finale.burst(core, gold, 185, 1.8)
      }
    }
    if (mode === 'clear') this.finale.clear()
    this.mode = mode
    this.timer = 0
    this.fire = false
    this.held = false
    this.locks = []
    this.move.set(0, 0)
    this.notify(mode)
  }
  startFight() {
    setTrack(`stage${this.k + 1}`)
    if (this.mode === 'launch') this.fx.clear()
    this.mode = 'play'
    this.timer = 0
    this.say(
      areas[this.k],
      ['第一景　／　J 射撃　 K 溜めて離す', '第二景　／　上下左右に旋回', '第三景　／　慣性飛行'][this.k],
      2.1,
    )
  }
  project(p) {
    return p.clone().project(this.camera)
  }
  unproject(x, y, z) {
    const a = this.camera.position,
      d = V(x, y, 0.5).unproject(this.camera).sub(a)
    return d.multiplyScalar((z - a.z) / d.z).add(a)
  }
  get live() {
    return this.foes.filter((a) => a.hp > 0 && !a.shield && a.p.z < this.pos.z - 1)
  }
  targets() {
    const list = this.live.map((a) => {
      const v = this.project(a.p)
      return { a, v, d: Math.hypot((v.x - this.aim.x) * this.camera.aspect, v.y - this.aim.y) }
    })
    return list.filter((m) => Math.abs(m.v.x) < 1.14 && Math.abs(m.v.y) < 1.15).sort((a, b) => a.d - b.d)
  }
  target() {
    const a = this.targets()[0]
    return a && (this.auto || a.d < 0.39) ? a.a : null
  }
  spawn(x, y, z, hp = 18, kind = 'interceptor') {
    const o = scout(kind)
    this.dynamic.add(o)
    o.position.set(x, y, z)
    const index = this.spawnIndex++
    const shooter = this.k === 0 ? index % 3 === 1 : index % 2 === 1
    this.foes.push({
      o,
      p: o.position,
      hp,
      max: hp,
      kind,
      r: kind === 'interceptor' ? 1.65 : 2.3,
      origin: o.position.clone(),
      t: 0,
      next: kind === 'laser' ? 1.34 : shooter ? 1.55 + (index % 4) * 0.29 : Infinity,
    })
  }
  waveNow() {
    const wave = this.wave++
    const swarm = this.k === 1 && (wave === 0 || wave === 3)
    const n = swarm ? 12 : [6, 7, 8, 7, 9, 8][wave]
    for (let i = 0; i < n; i++) {
      const type = swarm
        ? 'interceptor'
        : i === 1 && wave > 0
          ? 'shield'
          : i === n - 2 && wave > 0
            ? 'laser'
            : 'interceptor'
      const f = i - (n - 1) / 2,
        x = f * (swarm ? 3.46 : 5.4) * this.narrow
      const y = this.k ? 4 + Math.sin(i * 1.41 + wave) * 6.9 : 4 + Math.abs(f) * 1.77
      this.spawn(
        x,
        y,
        -42 - Math.abs(f) * 3.3 - (i % 2) * 6,
        type === 'shield' ? 43 : type === 'laser' ? 36 : 15,
        type,
      )
    }
    this.nextWave = 4.68
  }
  bossNow() {
    if (this.boss) return
    this.boss = this.titans[this.k]
    const b = this.boss
    b.root.visible = true
    this.scene.add(b.root)
    b.root.position.set(0, 0, -40)
    b.root.scale.setScalar(this.narrow)
    for (const p of b.parts) {
      p.hp = p.max
      p.o.visible = true
    }
    b.animate(0)
    this.foes.push(...b.parts)
    this.btime = 0
    this.nextAttack = 1.45
    this.attack = 0
    this.say(names[this.k], '部位を破壊して中央核を開け', 1.3)
  }
  addGauge() {
    if (!this.drive) this.gauge = Math.min(3, this.gauge + 1)
  }
  impact(scale = 1) {
    this.shake = Math.max(this.shake, 0.17 * scale)
    this.flash = Math.max(this.flash, 0.16 * scale)
  }
  rumble(intensity = 0.35) {
    if (this.reduced) return
    const motor = this.pad?.vibrationActuator
    if (motor?.playEffect)
      motor
        .playEffect('dual-rumble', { duration: 95, strongMagnitude: intensity, weakMagnitude: 0.31 })
        .catch(() => {})
  }
  damage(a, n, weapon = -1) {
    if (!a || a.hp <= 0 || a.shield || this.mode !== 'play') return false
    if (a.kind === 'shield' && (weapon === -1 || weapon === 1)) {
      this.blocks++
      this.fx.ring(a.p, 0xff943b, 2.43, 0.18)
      this.fx.streak(a.p, a.p.clone().add(V(8, 4, 13)), gold, 0.24, 0.089)
      if (!this.guardHint) {
        this.say('正面装甲', '1 で斬る ／ 3 で側面から照射', 1.44)
        this.guardHint = true
      }
      return false
    }
    this.lastImpact = a.p.clone()
    if (weapon >= 0 && weapon < 3 && this.drive) this.played.add(weapon)
    a.hp = Math.max(0, a.hp - n)
    this.fx.burst(a.p, weapon === 2 ? cyan : gold, 9, 0.52)
    this.hit = 0.11
    this.illuminate(a.o)
    if (a.hp > 0) {
      sound('hit')
      return true
    }
    a.o.visible = false
    this.score += a.core ? 5000 : a.boss ? 1250 : 125
    this.fx.burst(a.p, gold, a.boss ? 140 : 64, a.boss ? 1.85 : 1.05)
    this.fx.ring(a.p, gold, a.boss ? 9 : 4)
    this.combo += 1
    this.comboCount += 1
    this.chainTTL = 4.5
    this.run.peak = Math.max(this.run.peak, this.combo)
    if (!this.reduced) this.fx.explode(a.p, a.boss ? 1.7 : 0.83)
    sound('bang')
    if (a.boss) {
      this.rumble(0.88)
      this.freeze = 0.06
      this.breakSlow = 0.19
      this.impact(1.8)
      this.addGauge()
      if (++this.breaks % 3 === 0) this.bombs = Math.min(2, this.bombs + 1)
      this.warnings = this.warnings.filter((w) => {
        if (w.owner !== a) return true
        w.o.removeFromParent()
        return false
      })
      if (a.core) {
        this.score += this.hp * 350
        this.cut(this.k === 2 ? 'ending' : 'victory')
        sound('special')
        return true
      }
      this.boss.animate(this.btime)
      if (!this.boss.parts.at(-1).shield) {
        this.gauge = 3
        this.say('中央核、露出', 'E で覚醒を発動')
      } else this.say(a.role + ' 破壊', 'BREAK　＋ 1,250', 0.85)
    } else {
      a.o.removeFromParent()
      if (this.combo % 5 === 0) this.addGauge()
      if (++this.repair >= 10) {
        this.repair = 0
        if (this.hp < 3) {
          this.hp++
          this.say('外装修復', '十機撃破　＋1', 0.8)
        }
      }
    }
    return true
  }
  gun() {
    const a = this.target(),
      p = this.pos.clone()
    p.x += (this.seq++ % 2 ? 1 : -1) * [1.39, 1.76, 1.49][this.form]
    const dest = a ? a.p.clone() : this.unproject(this.aim.x, this.aim.y, -100)
    const o = ball(this.dynamic, mat(0x9efffc, false), ...p.toArray(), 0.136, 0.136, 0.592)
    this.projectiles.push({
      o,
      t: 0,
      bolt: true,
      target: a,
      dest,
      start: p,
      damage: this.drive ? 8 : 5,
      flight: clamp(p.distanceTo(dest) / 340, 0.05, 0.19),
    })
    this.fx.streak(p, dest, 0x54e9ff, 0.17, 0.063)
    if (!this.reduced) this.fx.flare(p, gold, 1.32, 0.08)
    this.fx.burst(p, gold, 4, 0.25)
    sound('gun')
    this.shot = this.drive ? 0.072 : 0.108
  }
  hold() {
    if (this.held || this.special || this.mode !== 'play') return
    this.held = true
    this.charge = 0
    this.lockTime = 0
    this.locks = []
    if (this.form === 2) {
      this.removePrisms()
      for (let i = 0; i < 6; i++) {
        const o = reflector()
        this.dynamic.add(o)
        const sign = i < 3 ? -1 : 1
        o.position
          .copy(this.pos)
          .add(
            V(
              sign * (5.3 + Math.sin(((i % 3) * PI) / 2)) * this.narrow,
              3.67 - 2.97 * (i % 3),
              -5 - (i % 3) * 2,
            ),
          )
        if (!this.k) o.position.y = Math.max(0.71, o.position.y)
        o.rotation.z = sign * 0.61
        this.prisms.push(o)
        this.fx.ring(o.position, cyan, 1, 0.32)
      }
      sound('lock', 4)
    }
  }
  removePrisms() {
    for (const p of this.prisms) p.removeFromParent()
    this.prisms = []
  }
  lock() {
    const list = this.targets()
      .filter((x) => this.auto || x.d < 0.85)
      .map((x) => x.a)
    const per = this.upgrades.includes('double') ? 2 : 1
    for (let i = 0; i < per && this.locks.length < 12 && list.length; i++) {
      let chosen = list.find((a) => !this.locks.includes(a))
      if (!chosen) chosen = list[this.locks.length % list.length]
      this.locks.push(chosen)
      sound('lock', this.locks.length)
    }
  }
  release() {
    if (!this.held || this.mode !== 'play') return
    const type = this.form,
      q = this.charge
    const a = this.target() || this.locks.find((p) => p.hp > 0)
    this.held = false
    const hit = a ? a.p.clone() : this.lastImpact?.clone() || this.unproject(this.aim.x, this.aim.y, -45)
    const saved = {
      type,
      t: 1,
      a,
      hit,
      locks: [...this.locks],
      mirrors: this.prisms.map((m) => m.position.clone()),
    }
    if (type === 0) {
      this.punch = 0.36
      this.knock = 0.29
      this.fx.ring(this.pos, gold, 3)
      if (!this.reduced) {
        for (let i = 1; i <= 3; i++)
          this.fx.ring(this.pos.clone().lerp(hit, i * 0.21), gold, 1.5 + i * 1.35, 0.19 + i * 0.07)
        if (this.k === 0)
          for (const s of side) {
            const bank = V(11 * s, 0, -10)
            this.fx.burst(bank, 0xbbefff, 105, 0.86, V(s * 3, 16, -6), true)
            this.fx.ring(bank, 0x9bdcff, 6, 0.54, true)
          }
      }
      this.rumble()
      this.fx.slash(this.pos, hit, this.narrow)
      this.fx.ray(this.pos, hit, gold, 0.162, 0.21)
      this.fx.ring(hit, gold, 5 + 4 * q, 0.43)
      sound('punch')
      this.impact()
      for (const p of this.live)
        if (p === a || p.p.distanceTo(hit) < 5 + 4 * q) this.damage(p, 18 + q * 32, 0)
      if (this.upgrades.includes('return')) this.shock(hit, 8, 17)
    } else if (type === 1) {
      if (!this.locks.length && a) this.locks.push(a)
      if (!this.locks.length) {
        for (let i = 0; i < 4; i++) this.missile(this.pos, { p: hit, hp: 0 }, i, 16, 1)
      }
      saved.locks = [...this.locks]
      this.locks.forEach((p, i) => this.missile(this.pos, p, i, 16, 1))
      this.locks = []
    } else {
      this.prismTime = this.upgrades.includes('hold') ? 2.4 : 1.15
      if (this.upgrades.includes('hold')) saved.t = 2.4
      this.rays = saved.mirrors.length
      for (const [i, m] of saved.mirrors.entries()) {
        this.fx.ray(this.pos.clone().add(V(i < 3 ? -1 : 1, 1.79, 0)), m, cyan, 0.077, 0.42)
        if (a?.kind === 'shield') {
          const flank = hit.clone().add(V(i < 3 ? -5 : 5, 2 - (i % 3), -2.64))
          this.fx.ray(m, flank, cyan, 0.142, 0.45)
          this.fx.ray(flank, hit, cyan, 0.193, 0.54)
          this.damage(a, 8 + 8 * q, 2)
          continue
        }
        this.fx.ray(m, hit, cyan, 0.139 + 0.13 * q, 0.5)
        const line = new T.Line3(m, hit)
        for (const p of this.live)
          if (p === a || line.closestPointToPoint(p.p, true, V()).distanceTo(p.p) < p.r)
            this.damage(p, 5 + q * 8, 2)
      }
      this.fx.ring(hit, cyan, 5)
      this.fx.flare(hit, cyan, this.reduced ? 3.5 : 9, 0.48)
      if (!this.reduced) this.fx.burst(hit, cyan, 56, 0.76)
      sound('beam')
    }
    this.charge = 0
    saved.duration = saved.t
    if (this.mode === 'play') this.res = saved
  }
  shock(hit, r, n) {
    this.fx.ring(hit, gold, r, 0.33)
    for (const a of this.live) if (a.p.distanceTo(hit) < r) this.damage(a, n, 3)
  }
  missile(origin, target, i, damage, weapon = -1) {
    const sign = i % 2 === 0 ? -1 : 1
    const o = ball(this.dynamic, mat(0xffffdf, false), 0, 0, 0, 0.137, 0.137, 0.38)
    const start = origin.clone().add(V(sign * (weapon === 1 ? 2.2 : 0), 0, 0))
    o.position.copy(start)
    o.visible = false
    if (!this.reduced) o.add(this.warhead.clone())
    const bend = V(
      sign * (5 + Math.random() * 8) * this.narrow,
      (this.k ? -2 : 1) + Math.random() * 10,
      -2 - Math.random() * 5,
    )
    this.projectiles.push({
      o,
      t: -0.035 * i,
      damage,
      target,
      start,
      bend,
      weapon,
      flight: 0.57 + Math.random() * 0.26,
      ribbon: this.fx.trail(weapon === 1 ? 0xffffff : gold, weapon === 1 ? 1.47 : 1),
    })
  }
  change(to) {
    if (this.mode !== 'play' || this.special || to === this.form || ![0, 1, 2].includes(to)) return
    if (this.shift) {
      this.queue = to
      return
    }
    if (this.held) this.release()
    if (this.mode !== 'play') return
    this.reserved = this.res?.type === this.form ? this.res : null
    this.res = null
    this.from = this.form
    this.form = to
    this.shift = 0.38
    this.voices.add(to)
    sound('shift')
    this.fx.ring(this.pos, cyan, 2.8, 0.34)
  }
  echo(r) {
    const k = '' + r.type + this.form
    this.lastEcho = k
    this.run.echoes++
    this.impactPulse = 0.49
    this.addGauge()
    this.score += 300
    const list = this.live,
      a = r.a?.hp > 0 ? r.a : this.targets()[0]?.a || list[0]
    const p = a?.p.clone() || r.hit
    this.fx.ring(this.pos, gold, 5)
    this.impact(1.4)
    if (!this.reduced && (k === '01' || !a)) this.fx.meteors(r.hit, this.narrow)
    if (!a) this.fx.burst(p, gold, this.reduced ? 23 : 65, 1.27)
    if (k === '20') {
      this.removePrisms()
      this.dynamic.add(this.fist)
      this.fist.position.copy(p)
      // Angle in from above, keeping the cuff clear of the player and the aiming HUD.
      this.fist.rotation.set(0.12, 0.43, -0.49)
      this.fist.scale.setScalar(1.3 * this.narrow)
      this.projectiles.push({ o: this.fist, t: 0, ghost: true, at: p.clone() })
      this.fx.ring(p, gold, 8, 0.57)
      if (!this.reduced) {
        this.fx.flare(p, 0xff810a, 9, 0.45)
        this.fx.burst(p, gold, 65, 1.3, V(6, 0, -3), true)
        this.fx.ring(p, cyan, 6, 0.44)
      }
    }
    if (!a) {
      // Preserve each signature even after the source volley clears the field.
      if (k === '10') this.fx.slash(this.pos, p, this.narrow)
      if (k === '12')
        for (let i = 0; i < 6; i++)
          this.fx.ray(p.clone().add(V((i - 2.5) * 4, 8 - i * 2, 14)), p, cyan, 0.19, 0.57)
      if (k === '02')
        for (const s of side) this.fx.ray(p.clone().add(V(12 * s, 6, -6)), p, cyan, 0.36, 0.48)
      if (k === '21') for (const m of r.mirrors) this.fx.streak(m, p, gold, 0.61, 0.23)
      this.erase()
      this.fx.ring(p, cyan, 10)
    } else if (k === '01') {
      for (let i = 0; i < 7; i++) this.missile(r.hit, list[i % list.length], i, 8)
    } else if (k === '10') {
      this.knock = 0.44
      this.punch = 0.4
      this.vel.x = clamp(a.p.x - this.pos.x, -4, 4) * 4
      this.fx.ray(this.pos, p, gold, 0.57, 0.29)
      this.shock(p, 9, 43)
    } else if (k === '12') {
      let prev = this.pos
      for (const t of new Set([...r.locks.filter((t) => t.hp > 0), a])) {
        this.fx.ray(prev, t.p, cyan, 0.23, 0.49)
        this.damage(t, 25, 2)
        prev = t.p
      }
      for (const b of this.projectiles.filter((b) => b.ribbon))
        this.fx.ray(b.o.position, p, cyan, 0.13, 0.29)
    } else if (k === '21') {
      r.mirrors.forEach((v, i) => this.missile(v, a, i, 17))
    } else if (k === '20') {
      this.shock(p, 10, 55)
      this.punch = 0.4
    } else if (k === '02') {
      for (const s of side) this.fx.ray(r.hit.clone().add(V(7 * s, 4, -12)), p, cyan, 0.32, 0.42)
      this.damage(a, 48, 2)
    }
    this.say('断層継起　' + echoes[k], forms[r.type] + '  →  ' + forms[this.form] + '　＋300', 1.12)
    sound('echo', Object.keys(echoes).indexOf(k))
  }
  erase() {
    this.projectiles = this.projectiles.filter((b) => {
      if (!b.hostile) return true
      this.fx.burst(b.o.position, gold, 8, 0.46)
      b.o.removeFromParent()
      return false
    })
  }
  bomb() {
    if (!this.bombs) return
    this.bombs--
    this.rumble(0.68)
    for (const w of this.warnings) w.o.removeFromParent()
    this.warnings = []
    this.erase()
    this.impact(2)
    sound('special')
    this.fx.ring(this.pos, gold, 26, 0.65)
    for (let i = 1; i <= 5; i++) this.fx.ring(V(0, 3, -i * 9), gold, 28, 0.51 + i * 0.11)
    // A wave also catches drones that have just crossed the aiming plane.
    for (const a of this.foes) if (!a.boss) this.damage(a, 999, 3)
    this.foes = this.foes.filter((a) => a.hp > 0)
    this.say('重力波', '全域解放', 1)
  }
  awaken() {
    if (this.special) return
    if (this.drive > 0 && this.played.size === 3) {
      const a = this.target() || this.live[0]
      if (!a) return
      this.drive = 0
      this.strike = a
      this.special = 1.14
      this.inv = 1.45
      this.held = false
      this.locks = []
      this.res = null
      this.shift = 0
      this.queue = null
      this.reserved = null
      this.form = 2
      this.say('天墜反転・ヴァルゼクト', 'アストレア　　スキュラ　　レイヴ', 1.48)
      this.fx.ring(a.p, cyan, 11, 0.55)
      sound('shift')
    } else if (!this.drive && this.gauge === 3) {
      this.gauge = 0
      this.drive = 8
      this.played.clear()
      this.voices = new Set([this.form])
      this.say('覚醒', '三形態の武装を当てて E', 1.6)
      sound('special')
      this.fx.ring(this.pos, gold, 12)
    }
  }
  dodge() {
    if (this.cool) return
    this.dash = 0.21
    this.cool = 0.65
    this.inv = 0.32
    sound('dodge')
    this.dashDir = this.move.clone()
    if (!this.dashDir.length()) this.dashDir.x = this.pos.x > 0 ? -1 : 1
    const near = this.projectiles.some((b) => b.hostile && b.o.position.distanceTo(this.pos) < 5.4)
    if (near || this.warnings.some((w) => w.t < 0.21 && this.hazard(w))) {
      this.slow = 0.4
      this.addGauge()
      this.score += 180
      this.run.just++
      this.say('間', 'JUST DODGE　＋180', 0.76)
      this.fx.ring(this.pos, cyan, 6, 0.4)
      this.rumble(0.42)
      this.targets()
        .slice(0, this.upgrades.includes('auto') ? 4 : 1)
        .forEach(({ a }, i) => this.missile(this.pos, a, i, 21, 3))
    }
  }
  hurt() {
    if (this.inv || this.god || this.mode !== 'play') return
    this.hp--
    this.combo = 0
    this.inv = 1.95
    this.impact(2)
    sound('punch')
    this.fx.burst(this.pos, pink, 64)
    if (this.hp <= 0) this.cut('dead')
  }

  enemyShot(a, offset = 0) {
    const o = ball(this.dynamic, mat(pink, false), ...a.p.toArray(), 0.34)
    ball(o, mat(0xffddeb, false), 0, 0, 0.52, 0.62)
    const target = this.pos.clone()
    target.x += offset
    this.projectiles.push({
      o,
      hostile: true,
      t: 0,
      v: target
        .sub(a.p)
        .normalize()
        .multiplyScalar(19 + this.k * 3),
    })
  }
  warn(owner, kind) {
    const o = group(this.dynamic)
    const s = owner.role === '左脚' ? -1 : 1
    const x = this.pos.x,
      y = this.pos.y
    const m = mat(pink, false)
    if (kind === 'laser') {
      const beam = mesh(o, sightTube, m)
      beam.scale.x = beam.scale.z = 0.055
      line(beam, owner.p, V(x, y, 4))
      mesh(o, warningRing, m, x, y, -1.6).scale.setScalar(1.74)
    } else if (kind === 'claw') {
      for (let j = 0; j < 14; j++) box(o, m, s * (0.45 + j * 0.79), 1.5, 0, 0.62, 0.16, 0.16)
    } else if (kind === 'wall') {
      for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1) box(o, m, i * 2 + x, 0, 0, 1.5, 16, 0.1)
    } else if (kind === 'pulse') {
      mesh(o, warningRing, m, x, y, 0).scale.setScalar(2.5)
    } else if (kind === 'sweep') {
      for (let i = -14; i <= 14; i++) box(o, m, i, y, 0, 0.76, 0.24, 0.2)
    } else {
      mesh(o, warningRing, m, x, y, 0).scale.setScalar(1.65)
    }
    o.position.z = kind === 'laser' ? 0 : -32
    this.warnings.push({ owner, kind, s, x, y, o, t: 1.48 })
  }
  hazard(w) {
    if (w.kind === 'pulse') return Math.hypot(this.pos.x - w.x, this.pos.y - w.y) < 2.5
    if (w.kind === 'claw') return this.pos.x * w.s > -0.2
    if (w.kind === 'sweep') return Math.abs(this.pos.y - w.y) < 1.1
    if (w.kind === 'wall') return Math.abs(this.pos.x - w.x) > 2.4
    return Math.hypot(this.pos.x - w.x, this.pos.y - w.y) < 1.9
  }
  enemies(dt) {
    if (!this.boss) {
      this.nextWave -= dt
      if (this.nextWave <= 0) {
        if (this.wave === 6) this.bossNow()
        else this.waveNow()
      }
    }
    for (const a of this.foes) {
      if (!a.hp || a.boss) continue
      a.t += dt
      a.next -= dt
      a.p.z += dt * (a.kind === 'interceptor' ? 9 + this.k : 5.89)
      a.p.x = a.origin.x + Math.sin(a.t * 1.46 + a.origin.x) * (a.kind === 'interceptor' ? 3.14 : 0.74)
      a.p.y = a.origin.y + Math.sin(a.t * 2 + a.origin.z)
      a.o.rotation.z = -Math.cos(a.t * 1.46 + a.origin.x) * 0.25
      if (a.next < 0.65 && a.next > 0 && !a.signaled) {
        a.signaled = true
        this.fx.ring(a.p, pink, 2.1, 0.6)
      }
      if (a.next <= 0 && a.p.z < -8) {
        if (a.kind === 'laser') this.warn(a, 'laser')
        else if (Math.abs(a.p.x) < 11) this.enemyShot(a)
        a.next = Infinity
      }
      if (a.p.z > 4) {
        a.hp = 0
        a.o.removeFromParent()
      }
    }
    this.foes = this.foes.filter((a) => a.hp > 0)
    if (this.boss) {
      this.btime += dt
      this.nextAttack -= dt
      const b = this.boss
      b.root.scale.setScalar(this.narrow)
      b.animate(this.btime)
      if (this.nextAttack <= 0) {
        const alive = b.parts.filter((a) => a.hp > 0 && !a.core)
        const a = alive[this.attack % alive.length] || b.parts.at(-1)
        if (a.core) {
          for (let i = -2; i <= 2; i++) this.enemyShot(a, i * 2.85)
        } else if (a.role === '護衛') {
          for (const s of side) this.spawn(s * 8, 7, -38, 15)
        } else if (a.role === '横風') {
          this.wind = 2.3
          this.say('横風　→', '左へ切り返せ', 0.9)
        } else {
          const kind = [
            'claw',
            'laser',
            a.role === '天頂' ? 'wall' : a.role === '西極' ? 'sweep' : 'track',
          ][this.k]
          this.warn(a, kind)
        }
        this.attack++
        this.nextAttack = a.core ? 1.46 : 1.9
      }
    }
    this.warnings = this.warnings.filter((w) => {
      w.t -= dt
      if (!w.owner.hp) {
        w.o.removeFromParent()
        return false
      }
      if (w.kind === 'laser') {
        line(w.o.children[0], w.owner.p, V(w.x, w.y, 3))
        if (w.t <= 0) {
          this.fx.ray(w.owner.p, V(w.x, w.y, 3), pink, 0.799, 0.41)
          this.fx.flare(w.owner.p, pink, 6, 0.4)
          sound('beam')
        }
      } else w.o.position.z = -32 * clamp(w.t, 0, 1)
      w.o.visible = this.reduced || w.t < 1 || Math.floor(w.t * 15) % 2 === 0
      if (w.t > 0) return true
      if (this.hazard(w)) this.hurt()
      w.o.removeFromParent()
      return false
    })
  }
  updateBullets(dt, enemyDt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const b = this.projectiles[i],
        p = b.o.position
      let done = false
      if (b.hostile) {
        b.t += enemyDt
        p.addScaledVector(b.v, enemyDt)
        const eta = (this.pos.z - p.z) / b.v.z
        if (eta > 0 && eta < 0.7 && p.clone().addScaledVector(b.v, eta).distanceTo(this.pos) < 1.48)
          this.incoming = Math.max(this.incoming, 0.07)
        if (p.distanceToSquared(this.pos) < 0.78) {
          this.hurt()
          done = true
        }
        if (p.z > 7 || b.t > 6) done = true
      } else if (b.bolt) {
        b.t += dt
        const u = Math.min(1, b.t / b.flight)
        p.lerpVectors(b.start, b.target?.p || b.dest, u)
        if (u === 1) {
          if (b.target) this.damage(b.target, b.damage)
          done = true
        }
      } else if (b.ghost) {
        b.t += dt
        const u = clamp(b.t / 0.62, 0, 1)
        const punch = 1 - (1 - clamp(u * 3, 0, 1)) ** 3
        p.copy(b.at).add(V(-6 + 6 * punch, (6.8 - 4.2 * punch) * this.narrow, 8 - 6 * punch))
        b.o.scale.setScalar((1.52 + 0.39 * punch) * this.narrow * (1 - T.MathUtils.smoothstep(u, 0.72, 1)))
        done = u === 1
      } else {
        if (b.t <= 0 && b.t + dt > 0) sound('missile')
        b.t += dt
        if (b.t < 0) continue
        b.o.visible = true
        if (b.target.hp <= 0 && !b.switched) {
          b.target = this.live[0] || b.target
          b.switched = true
        }
        const t = clamp(b.t / b.flight, 0, 1)
        p.lerpVectors(b.start, b.target.p, t * t).addScaledVector(b.bend, Math.sin(t * PI))
        if (b.weapon === 1) {
          const twist = Math.sin(t * PI) * Math.sin(10 * t + b.bend.x)
          p.x += twist * 1.65 * this.narrow
          p.y += Math.cos(10 * t + b.bend.x) * Math.sin(t * PI) * 1.4
        }
        b.ribbon.push(p)
        if (t >= 1) {
          this.damage(b.target, b.damage, b.weapon)
          this.fx.ring(p, gold, 1.8, 0.33)
          if (!this.reduced) this.fx.explode(p, 0.69)
          sound('detonate', i % 5)
          done = true
        }
      }
      if (done) {
        b.o.removeFromParent()
        b.ribbon?.stop()
        this.projectiles.splice(i, 1)
      }
    }
  }
  movePlayer(dt) {
    const { move: m, vel: v, pos: p, form: f, k } = this
    const speed = [11, 17, 10][f]
    if (k && (f === 2 || (k === 2 && f !== 0))) {
      v.x += m.x * dt * 36
      v.y += m.y * dt * 36
      v.clampLength(0, speed).multiplyScalar(Math.exp(-dt * (f === 2 ? 0.68 : 1.4)))
    } else {
      v.x += (m.x * speed - v.x) * ease(dt * (k === 1 ? 6 : 14))
      v.y += (m.y * speed - v.y) * ease(dt * 9)
    }
    const dash = this.dash > 0 ? this.dashDir : null
    const limit = 8 * this.narrow
    p.x = clamp(p.x + dt * ((dash ? dash.x * 28 : v.x) + (this.wind ? 7 : 0)), -limit, limit)
    if (!k) {
      p.y += [2.45 - p.y, 2.14 - p.y, 3.4 - p.y][f] * ease(dt * 9)
      p.z += (-m.y * 1.4 - p.z) * ease(dt * 8)
      for (const s of side)
        if (f === 0)
          this.fx.burst(
            p.clone().add(V(s * 0.79, -2.31, 0.12)),
            gold,
            this.reduced ? 1 : 4,
            0.46,
            V(s * 3, 2, 16),
            true,
          )
    } else {
      p.y = clamp(p.y + dt * (dash ? dash.y * 28 : v.y), -5.6, 6.5)
      p.z *= Math.exp(-dt * 6)
    }
    this.bank += (-v.x * (k === 1 ? 0.029 : 0.012) - this.bank) * ease(dt * 6)
    this.distance += dt * ([28, 39, 25][k] + (f === 1 ? 13 : 0) + (this.dash ? 32 : 0) + (k ? 0 : m.y * 10))
  }
  motionFx(dt) {
    const rush = Math.max(
      this.dash ? 1 : 0,
      this.knock ? 0.83 : 0,
      this.impactPulse * 2,
      this.special ? 0.94 : 0,
      this.drive ? 0.52 : 0,
      this.form === 1 ? 0.24 + (0.15 * Math.abs(this.vel.x)) / 17 : 0,
    )
    this.speed += (rush - this.speed) * ease(dt * (rush > this.speed ? 19 : 7))
    if (this.k === 1 && this.distance >= this.nextCloud) {
      this.nextCloud += 182
      if (!this.reduced) {
        this.cloud = 0.66
        this.fx.ring(this.pos.clone().add(V(0, 0, -7)), 0xbcefff, 21, 0.49)
        sound('wind')
      }
    }
    if (this.form === 1 && this.k === 1 && !this.reduced && !this.shift) {
      if (!this.vapor.length) this.vapor = side.map(() => this.fx.trail(0xe5ffff))
      this.vapor.forEach((tail, i) => {
        const x = side[i] * 2.71 * Math.sqrt(this.narrow)
        tail.push(
          this.pos.clone().add(V(Math.cos(this.bank) * x, 0.33 + Math.sin(this.bank) * x, 0.32)),
          0.18,
        )
      })
    } else if (this.vapor.length) {
      this.vapor.forEach((t) => t.stop())
      this.vapor = []
    }
  }
  cameraAt() {
    const p = this.pos,
      c = this.camera
    const fov = this.reduced ? 55 : 55 + this.speed * 9
    if (Math.abs(fov - c.fov) > 0.005) {
      c.fov = fov
      c.updateProjectionMatrix()
    }
    const z = 12 + (1 - this.narrow) * 4
    const shake = this.reduced ? 0 : this.shake
    c.position.set(
      p.x * (1 - 0.51 * this.narrow) + shake * (Math.random() - 0.5),
      p.y * (this.k ? 0.77 : 0.25) +
        (this.k ? 3.55 : 4.96) -
        (1 - this.narrow) * 1.43 +
        shake * (Math.random() - 0.5),
      z,
    )
    c.rotation.set(this.k ? -0.056 : -0.094, 0, this.reduced ? 0 : this.bank * 0.21)
    c.updateMatrixWorld(true)
  }
  tick(dt) {
    if (this.mode !== 'play') {
      this.cinematic(dt)
      return
    }
    if (this.freeze > 0) {
      this.freeze -= dt
      return
    }
    const enemyDt = this.slow ? dt * 0.25 : this.breakSlow ? dt * 0.48 : dt
    this.run.seconds += dt
    this.updateFlashes(dt)
    if (this.chainTTL <= 0) this.combo = 0
    this.time += dt
    for (const key of [
      'inv',
      'cool',
      'dash',
      'slow',
      'hit',
      'knock',
      'punch',
      'drive',
      'wind',
      'incoming',
      'breakSlow',
      'impactPulse',
      'chainTTL',
      'cloud',
      'shot',
      'shake',
      'flash',
    ])
      this[key] = Math.max(0, this[key] - dt)
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null
    if (this.res && !this.slow && (this.res.t -= dt) <= 0) this.res = null
    if (!this.held && this.prisms.length && (this.prismTime -= dt) <= 0) this.removePrisms()
    if (this.shift) {
      this.shift = Math.max(0, this.shift - dt)
      if (!this.shift) {
        sound('seat', this.form)
        if (this.reserved) this.echo(this.reserved)
        this.reserved = null
        const next = this.queue
        this.queue = null
        if (next != null) this.change(next)
      }
    }
    if (this.mode !== 'play') return
    this.movePlayer(dt)
    this.motionFx(dt)
    this.cameraAt()
    this.enemies(enemyDt)
    if (this.mode !== 'play') return
    if (this.auto) {
      const want = new T.Vector2(this.move.x * 0.36, this.k ? this.move.y * 0.38 : 0.04)
      const targets = this.live
        .map((a) => this.project(a.p))
        .filter((p) => Math.abs(p.x) < 1 && Math.abs(p.y) < 1)
      const dist = (p) => Math.hypot(p.x - want.x, p.y - want.y)
      const closest = targets.sort((a, b) => dist(a) - dist(b))[0]
      this.aim.lerp(closest || want, ease(dt * 23))
    }
    if (this.held) {
      this.charge = Math.min(1, this.charge + dt * (this.drive ? 3.7 : 1.42))
      if (this.form === 1 && (this.lockTime -= dt) <= 0) {
        this.lock()
        this.lockTime = this.drive ? 0.045 : 0.088
      }
      for (const m of this.prisms) m.rotation.y += dt * 6
    }
    if (this.special) {
      this.special = Math.max(0, this.special - dt)
      if (this.special < 0.8 && this.form === 2) {
        this.from = 2
        this.form = 1
        this.shift = 0.38
        sound('missile')
      }
      if (this.special < 0.4 && this.form === 1) {
        this.from = 1
        this.form = 0
        this.shift = 0.38
        this.punch = 0.6
        sound('shift')
      }
      if (!this.special) {
        const target = this.strike.hp ? this.strike : this.live[0]
        if (target) {
          this.fx.ray(this.pos, target.p, gold, 1, 0.41)
          this.shock(target.p, 35, 300)
        }
        this.impact(3)
        sound('special')
      }
    } else if (this.fire && !this.shot) this.gun()
    this.updateBullets(dt, enemyDt)
    this.fx.update(dt)
    const left = this.boss ? this.boss.parts.filter((a) => a.hp && !a.core).length : 3
    // A final hit above can already have switched to the ending track.
    if (this.mode === 'play') music(dt, this.k, this.drive ? this.voices.size : 0, left)
  }
  cinematic(dt) {
    const m = this.mode
    if (['home', 'pause', 'dead', 'upgrade', 'clear'].includes(m)) return
    const firstFrame = this.timer === 0
    this.timer += dt
    this.time += dt
    this.distance += dt * (m === 'rise' ? 68 : 19)
    if (this.battleLayer.visible) this.fx.update(dt)
    else {
      if (firstFrame && (m === 'ending' || m === 'victory')) this.clearBattle()
      this.finale.update(dt)
    }
    const t = this.timer
    if (m === 'intro' && t >= 1.8) {
      if (this.upgrades.length) {
        this.startFight()
        this.notify('play')
      } else this.cut('launch')
    }
    if (m === 'launch') {
      if (t - dt < 0.85 && t >= 0.85) sound('shift')
      for (const [index, beat] of [1.13, 1.61, 1.94].entries()) {
        if (t - dt < beat && t >= beat) {
          sound('lock', index * 5)
          const pivot = this.pos.clone().add(V(0, 1.85 * (1 - clamp((beat - 0.85) / 1.3, 0, 1)), 0))
          this.fx.ring(pivot, index === 1 ? gold : cyan, 2.6 + index, 0.4)
          if (!this.reduced) {
            this.fx.flare(pivot, gold, 3, 0.21)
            for (const s of side)
              this.fx.streak(pivot.clone().add(V(s * 9, 4 - index * 3, -1)), pivot, cyan, 0.24, 0.051)
          }
        }
      }
      if (t - dt < 2.15 && t >= 2.15) {
        sound('seat', this.form)
        this.fx.ring(this.pos, gold, 7)
        if (!this.reduced) {
          this.fx.ring(this.pos, cyan, 4, 0.55)
          this.fx.burst(this.pos, gold, 82, 0.9, V(0, 0, -3), true)
        }
      }
      if (t >= 2.85) {
        this.startFight()
        this.notify('play')
      }
    }
    if (m === 'victory' && t > 1.3) this.cut('upgrade')
    if (m === 'rise' && this.form !== this.k + 1) {
      this.from = this.form
      this.form = this.k + 1
      this.shift = 0.38
      sound('shift')
    }
    if (m === 'rise') this.shift = Math.max(0, this.shift - dt)
    if (m === 'rise') this.speed = T.MathUtils.smoothstep(t, 0, 1.35)
    if (m === 'rise' && t > 1.85) {
      this.reset(this.k + 2, 'intro', true)
      this.notify('intro')
    }
    if (m === 'ending') {
      if (t >= 1.2 && t - dt < 1.2) {
        sound('dawn')
        const impact = V(2.27, 3.18, 0.28)
        this.finale.flare(impact, gold, this.reduced ? 3 : 11, 0.56)
        for (let i = 0; i < (this.reduced ? 2 : 6); i++)
          this.finale.ring(impact, gold, 2 + i * 2, 0.52 + i * 0.3)
        this.finale.burst(impact, gold, this.reduced ? 28 : 105, 1.2, V(0, 0, -4))
        if (!this.reduced) this.finale.burst(impact, cyan, 65, 1.6, V(1, 0, -2), true)
        for (let i = 0; i < 11; i++) {
          const a = (i * TAU) / 11
          this.finale.ray(impact, V(2.27 + 5 * Math.cos(a), 3.18 + 5 * Math.sin(a), -1), gold, 0.016, 1.35)
        }
      }
      if (t >= 2.12 && t - dt < 2.12) this.notify('rain')
      if (t > 5.17) this.cut('clear')
    }
  }
  draw() {
    const r = this.rig.root,
      t = this.timer
    this.cameraAt()
    r.visible = true
    r.scale.setScalar(0.498 * Math.sqrt(this.narrow))
    r.position.copy(this.pos)
    r.rotation.set(this.k ? this.vel.y * 0.017 : 0, -this.vel.x * 0.012, this.bank)
    r.position.y += 0.06 * Math.sin(this.time * 6)
    r.position.z -= Math.sin((this.knock * PI) / 0.44) * 1.5
    if (this.dash && !this.reduced)
      r.rotation.z += ((TAU * this.dash) / 0.21) * Math.sign(this.dashDir.x || 1)
    if (this.mode === 'play' && this.inv > 0.4 && this.hp < 3 && !this.reduced)
      r.visible = Math.sin(this.time * 38) > -0.45
    let from = this.shift ? this.from : this.form,
      u = 1 - this.shift / 0.38,
      to = this.form
    let punch = clamp(this.punch * 4, 0, 1),
      sunrise = 0,
      rise = 0
    if (this.mode === 'launch') {
      from = 3
      u = clamp((t - 0.85) / 1.3, 0, 1)
      r.position.y += 0.79 * (1 - u)
      // Hold the frontal view through assembly. Turn only after every joint is seated.
      r.rotation.y = Math.PI * (1 - T.MathUtils.smoothstep(t, 2.18, 2.83))
      r.rotation.x = 0.31 * (1 - u)
      r.rotation.z = Math.sin(t * 3) * 0.055 * (1 - u)
      r.scale.multiplyScalar(1 + (0.047 + 0.13 * this.narrow) * Math.sin(PI * clamp(t / 2.85, 0, 1)))
      this.camera.position.z += (5 - 4 * this.narrow) * (1 - u)
    }
    if (this.mode === 'rise') {
      this.boss.root.visible = false
      this.dynamic.visible = false
      rise = t * t * 10
      r.position.y += t * t * 2
      r.rotation.x = t * 0.65
      this.camera.rotation.x += t * 0.11
    }
    if (this.mode === 'victory') {
      this.boss.root.visible = false
      this.dynamic.visible = false
    } else this.dynamic.visible = !['ending', 'clear', 'rise'].includes(this.mode)
    if (this.mode === 'ending' || this.mode === 'clear') {
      this.boss.root.visible = false
      const age = this.mode === 'clear' ? 5.17 : t
      const a = clamp(age / 1.2, 0, 1)
      const swing = T.MathUtils.smoothstep(age, 1.38, 2.32)
      const rest = T.MathUtils.smoothstep(age, 1.85, 3.47)
      sunrise = T.MathUtils.smoothstep(age, 1.35, 3.05)
      this.halo.visible = swing < 1
      this.halo.position.set(2.27, 3.18, -0.9 - 23 * swing)
      this.halo.rotation.set(0.17, -0.84 + 0.29 * a, 0.48 * age + swing * 1.61)
      this.halo.scale.setScalar(0.247 * (1 - swing))
      this.camera.position.set(0, 2, 9 / this.narrow)
      this.camera.rotation.set(0, 0, this.reduced ? 0 : 0.17 * (1 - rest))
      r.scale.setScalar(0.52)
      r.position.set(-4.2 + 4.55 * a - rest * 1.45, 2.08, 0)
      r.rotation.set(0, -1.18 - rest * 1.58, -0.14 * (1 - rest))
      r.visible = true
      from = this.form
      to = 0
      u = clamp(age * 2, 0, 1)
      punch = clamp((age - 0.76) * 2.4, 0, 1) * (1 - rest)
    }
    this.camera.updateMatrixWorld(true)
    this.rig.pose(
      from,
      to,
      u,
      this.time,
      this.drive ? 3 : this.gauge,
      this.vel.x / 14,
      punch,
      this.prisms.length > 0,
    )
    this.env(
      this.k,
      this.time,
      this.distance,
      this.camera,
      this.pos,
      sunrise,
      rise,
      this.mode === 'ending' || this.mode === 'clear',
      this.boss?.root,
    )
    const playing = this.mode === 'play'
    const light = !this.reduced
    this.slip(
      light ? this.speed : 0,
      this.time,
      playing && light ? Math.sin((this.cloud * PI) / 0.66) : 0,
      light && playing && this.k === 2,
    )
    this.stage.bloom.strength = this.reduced ? 0.038 : 0.113
    this.stage.draw()
    this.renderedFrames++
  }
}
