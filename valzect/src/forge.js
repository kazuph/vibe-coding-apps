import * as T from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

export const rad = Math.PI / 180,
  both = [-1, 1]
export function joint(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
function surface(rough, paint = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const ctx = c.getContext('2d')
  let seed = 951
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  ctx.fillStyle = paint ? '#fff' : rough ? '#aaa' : '#888'
  ctx.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < (paint ? 4500 : 38000); i++) {
    ctx.fillStyle = rand() < 0.5 ? '#ffffff12' : '#00000014'
    ctx.fillRect(rand() * 1024, rand() * 1024, rand() * 110, rand() * 1.3)
  }
  for (let i = 0; i < 4; i++) {
    ctx.translate(1024, 0)
    ctx.rotate(Math.PI / 2)
    for (const [offset, col, width] of [
      [3, '#eee', 3],
      [0, rough ? '#fff' : '#111', paint ? 12 : 5],
    ]) {
      ctx.strokeStyle = col
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(0, 172 + offset)
      ctx.lineTo(290, 172 + offset)
      ctx.lineTo(344, 118 + offset)
      ctx.lineTo(790, 118 + offset)
      ctx.lineTo(880, 28 + offset)
      ctx.stroke()
    }
    for (const x of [370, 390, 766]) {
      ctx.fillStyle = rough ? '#fff' : '#222'
      ctx.beginPath()
      ctx.arc(x, 139, paint ? 10 : 6, 0, 7)
      ctx.fill()
      ctx.fillStyle = '#aaa'
      ctx.fillRect(x - 3, 137, 6, 3)
    }
    for (let j = 0; j < 6; j++) ctx.fillRect(430 + j * 17, 68, 11, 31)
    if (paint) {
      ctx.fillStyle = '#585858'
      ctx.fillRect(193, 157, 52, 30)
      ctx.fillStyle = '#dfdfdf'
      ctx.fillRect(199, 161, 40, 20)
      ctx.fillStyle = '#555'
      ctx.fillRect(223, 163, 6, 16)
      ctx.fillStyle = '#eee'
      ctx.fillRect(483, 836, 82, 19)
      ctx.fillStyle = '#333'
      ctx.fillRect(483, 848, 64, 7)
    }
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const map = surface(false, true),
  roughnessMap = surface(true),
  bumpMap = surface(false)
function metal(color, metalness, roughness, bumpScale = 0.006) {
  return new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    bumpScale,
    bumpMap,
    roughnessMap,
    map,
    vertexColors: true,
  })
}
const glow = (g) =>
  new T.MeshStandardMaterial({
    color: 0x004b49,
    emissive: new T.Color(0.025 * g, g, 0.72 * g),
    roughness: 0.26,
  })
export const red = metal(0xbb082a, 0.62, 0.363),
  scarlet = metal(0xfa1837, 0.57, 0.36),
  wine = metal(0x680e25, 0.57, 0.5),
  dark = metal(0x212839, 0.78, 0.59),
  black = metal(0x090d16, 0.56, 0.72),
  steel = metal(0x58647a, 0.87, 0.46),
  silver = metal(0xe6edff, 0.74, 0.39),
  gold = metal(0xffb338, 0.82, 0.39),
  bronze = metal(0xb4743c, 0.86, 0.43),
  light = glow(2.84),
  hot = glow(5.6),
  jade = metal(0x008982, 0.45, 0.24),
  glass = new T.MeshPhysicalMaterial({
    color: 0x1b6984,
    metalness: 0.32,
    roughness: 0.13,
    transmission: 0.36,
    clearcoat: 1,
    ior: 1.48,
  })
export function put(p, g, m, x = 0, y = 0, z = 0) {
  if (m.map && !g.attributes.color) {
    g.setAttribute(
      'color',
      new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3),
    )
  }
  const o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  p.add(o)
  return o
}
// Crown a convex perimeter with a pitched facet, a narrow highlight and a folded return.
export function plate(p, m, z, pts, h = 0.08, thick = 0.08, peak = 0.5) {
  const n = pts.length
  const v = pts.map(([x, y, d = 0]) => new T.Vector3(x, y, z + d))
  if (T.ShapeUtils.area(v) < 0) v.reverse()
  const center = v.reduce((a, b) => a.add(b), new T.Vector3()).divideScalar(n)
  const tip = center.clone()
  tip.x += (peak - 0.5) * (Math.max(...v.map((a) => a.x)) - Math.min(...v.map((a) => a.x)))
  tip.z += h
  const back = v.map((a) =>
    a
      .clone()
      .lerp(center, 0.166)
      .add(new T.Vector3(0, 0, -thick)),
  )
  const rim = v.map((a) =>
    a
      .clone()
      .lerp(center, 0.089)
      .add(new T.Vector3(0, 0, Math.min(0.031, h * 0.59))),
  )
  const data = []
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    data.push(
      rim[i],
      rim[j],
      tip,
      v[i],
      v[j],
      rim[j],
      rim[j],
      rim[i],
      v[i],
      back[i],
      back[j],
      v[j],
      v[j],
      v[i],
      back[i],
    )
    if (i > 0 && i < n - 1) data.push(back[0], back[j], back[i])
  }
  const geo = facets(data)
  if (!m.emissive.g) {
    const col = []
    for (let i = 0; i < data.length; i++) {
      const pt = data[i],
        a = back.includes(pt) ? 0.24 : v.includes(pt) ? 0.45 : rim.includes(pt) ? 1.11 : 1
      col.push(a, a, a)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  }
  return put(p, geo, m)
}
function facets(data) {
  const g = new T.BufferGeometry().setFromPoints(data)
  const uv = []
  for (const { x, y, z } of data) uv.push(x * 0.77 + z * 0.27, y * 0.77 + z * 0.54)
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return toCreasedNormals(g, Math.PI / 4)
}
// Stations from bottom to top: height, width, depth, center x, center z.
export function loft(p, m, sections) {
  const ring = [
    [0, 1],
    [-0.65, 0.81],
    [-1, 0.34],
    [-1, -0.46],
    [-0.58, -0.9],
    [0, -1],
    [0.58, -0.9],
    [1, -0.46],
    [1, 0.34],
    [0.65, 0.81],
  ]
  const loops = sections.map(([y, w, d, x = 0, z = 0]) =>
    ring.map(([a, b]) => new T.Vector3(x + (a * w) / 2, y, z + (b * d) / 2)),
  )
  const data = []
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length
    for (let k = 1; k < loops.length; k++) {
      const a = loops[k - 1],
        b = loops[k]
      data.push(a[i], b[i], b[j], b[j], a[j], a[i])
    }
    if (i && j)
      data.push(loops[0][0], loops[0][i], loops[0][j], loops.at(-1)[0], loops.at(-1)[j], loops.at(-1)[i])
  }
  return put(p, facets(data), m)
}
export function trim(p, m, z, pts, d = 0.04, b = 0.009) {
  const shape = new T.Shape(pts.map((q) => new T.Vector2(...q)))
  return put(
    p,
    new T.ExtrudeGeometry(shape, { depth: d, bevelThickness: b, bevelSize: b, bevelSegments: 1 }),
    m,
    0,
    0,
    z,
  )
}
export function shaft(p, m, x, y, z, r, len, axis = 'y', ratio = 1) {
  const g = new T.LatheGeometry(
    [
      [0, 0],
      [0.84, 0],
      [1, 0.06],
      [ratio, 0.94],
      [ratio * 0.84, 1],
      [0, 1],
    ].map(([a, b]) => new T.Vector2(a * r, (b - 0.5) * len)),
    16,
  )
  const o = put(p, g, m, x, y, z)
  if (axis === 'x') o.rotation.z = -Math.PI / 2
  if (axis === 'z') o.rotation.x = Math.PI / 2
  return o
}
export function hub(p, x, y, z, r, axis = 'x') {
  const o = joint(p, x, y, z)
  if (axis === 'x') o.rotation.y = Math.PI / 2
  for (const [i, m, a] of [
    [0, black, 1],
    [1, steel, 0.9],
    [2, bronze, 0.74],
    [3, dark, 0.62],
    [4, silver, 0.43],
    [5, gold, 0.24],
  ])
    shaft(o, m, 0, 0, i * r * 0.11, r * a, r * 0.17, 'z')
  return o
}
export function slit(p, m, z, x, y, w, h, dx = 0) {
  plate(
    p,
    m,
    z,
    [
      [x - w / 2, y],
      [x + dx / 2, y + h / 2],
      [x + w / 2, y],
      [x - dx / 2, y - h / 2],
    ],
    0.012,
    0.016,
  )
}
// Batch only rigid siblings, leaving every hinge independently addressable.
export function batch(root) {
  for (const c of [...root.children]) if (c.isGroup) batch(c)
  const groups = new Map()
  for (const obj of [...root.children])
    if (obj.isMesh) {
      if (!groups.has(obj.material)) groups.set(obj.material, [])
      groups.get(obj.material).push(obj)
    }
  for (const [mat, objs] of groups) {
    if (objs.length < 2) continue
    const parts = objs.map((o) => {
      o.updateMatrix()
      root.remove(o)
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
      return g.applyMatrix4(o.matrix)
    })
    put(root, mergeGeometries(parts), mat)
  }
}

// Bake local mirrors into vertex winding before merging the shells on a hinge.
export function weld(root) {
  root.updateMatrixWorld(true)
  const binds = new Map()
  root.traverse((o) => {
    if (!o.isMesh) return
    let anchor = o.parent
    while (anchor !== root && !anchor.name && !anchor.userData.hinge) anchor = anchor.parent
    if (!binds.has(anchor)) binds.set(anchor, [])
    binds.get(anchor).push(o)
  })
  for (const [anchor, meshes] of binds) {
    for (const o of meshes) {
      const local = anchor.matrixWorld.clone().invert().multiply(o.matrixWorld)
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
      g.applyMatrix4(local)
      if (local.determinant() < 0) {
        for (const { array, itemSize: n } of Object.values(g.attributes)) {
          for (let i = 0; i < array.length; i += 3 * n)
            for (let k = i; k < i + n; k++) {
              const a = array[k]
              array[k] = array[k + n]
              array[k + n] = a
            }
        }
      }
      anchor.add(o)
      o.geometry = g
      o.position.set(0, 0, 0)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1)
    }
  }
  batch(root)
}
