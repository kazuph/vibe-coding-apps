import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const V = (...p) => new T.Vector3(...p),
  PI = Math.PI,
  TAU = PI * 2
export const red = 0xe43918,
  gold = 0xffb32d,
  ink = 0x211f38,
  white = 0xffefd1,
  jade = 0x138762,
  cyan = 0x53ffff,
  pink = 0xff168c
export const clamp = T.MathUtils.clamp
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  parent?.add(o)
  o.position.set(x, y, z)
  return o
}
const mats = new Map(),
  shapes = new Map()
function geo(k, make) {
  if (!shapes.has(k)) shapes.set(k, make())
  return shapes.get(k)
}
export function mat(c, lit = true) {
  const key = c + ':' + lit
  if (!mats.has(key))
    mats.set(
      key,
      lit
        ? new T.MeshStandardMaterial({ color: c, metalness: 0.58, roughness: 0.34 })
        : new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(2.6) }),
    )
  return mats.get(key)
}
export function mesh(o, g, c, x = 0, y = 0, z = 0, lit = true) {
  const m = new T.Mesh(g, c?.isMaterial ? c : mat(c, lit))
  o?.add(m)
  m.position.set(x, y, z)
  return m
}
export function box(o, c, x, y, z, w, h, d, round = 0) {
  let g = round
    ? geo([w, h, d, round].join(','), () => new RoundedBoxGeometry(w, h, d, 1, round))
    : geo('box', () => new T.BoxGeometry())
  let a = mesh(o, g, c, x, y, z)
  if (!round) a.scale.set(w, h, d)
  return a
}
export function ball(o, c, x, y, z, w, h = w, d = w) {
  let m = mesh(
    o,
    geo('orb', () => new T.IcosahedronGeometry(1, 1)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
import { buildRig, modes } from './rig.js'
import { ripper, bracer, hand } from './armor.js'
import { weld, glass } from './forge.js'
export function gauntlet() {
  const g = group()
  bracer(g)
  hand(group(g, 0, -1.29, 0))
  const claw = group(g, 0.38, 0, 0.18)
  claw.rotation.y = -0.98
  ripper(claw).forEach((p, i) => (p.rotation.x = 0.31 * (1 - i)))
  weld(g)
  return g
}
export function robot() {
  const rig = buildRig(),
    root = group(),
    mount = group(root)
  mount.rotation.y = PI
  mount.add(rig.root)
  // In combat the canopy uses the same clear coat with an opaque backing.
  // This saves a second transmission draw of the entire battlefield.
  const canopy = glass.clone()
  canopy.transmission = 0
  rig.root.traverse((o) => {
    if (o.material === glass) o.material = canopy
  })
  const claws = ['bicep', 'bracer', 'hand', 'ripper'].map((k) => rig.root.getObjectByName('right.' + k))
  const socket = rig.root.getObjectByName('right.pauldron')
  const bits = []
  for (const s of ['left', 'right'])
    for (let i = 0; i < 3; i++) bits.push(rig.root.getObjectByName(s + '.reflector' + i))
  const centers = [4.62, 3.38, 5.97, 4.2]
  function pose(from, to, u, time, boost, steer, punch, deployed) {
    rig.seek(modes[from], modes[to], u)
    mount.position.y = -T.MathUtils.lerp(centers[from], centers[to], u)
    const strike = punch * (to === 0 ? u : 0)
    const pitch = -1.43 * strike,
      pivot = socket.position
    for (const limb of claws) {
      limb.position
        .sub(pivot)
        .applyAxisAngle(V(1, 0, 0), pitch)
        .add(pivot)
      limb.rotation.x += pitch
    }
    for (const [i, bit] of bits.entries()) {
      bit.visible = !deployed
      if (to === 2) bit.position.y += 0.12 * Math.sin(time * 3 + i) * u
    }
    mount.rotation.z = clamp(steer, -1, 1) * 0.052
    mount.rotation.x = 0.035 * Math.sin(time * 4) + (boost === 3 ? 0.04 : 0)
  }
  return { root, pose }
}
