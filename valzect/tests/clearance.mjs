// The rig only needs canvas when painting the surface maps, unused by the CPU geometry tests.
import * as T from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import assert from 'node:assert/strict'
const context = new Proxy({}, { get: () => () => {} })
globalThis.document = { createElement: () => ({ getContext: () => context }) }
const { buildRig, modes } = await import('../src/rig.js')
const { root, seek } = buildRig()
const shapes = new Map()
function collider(node) {
  if (!shapes.has(node)) {
    const parts = node.children
      .filter((o) => o.isMesh)
      .map((o) => {
        const g = new T.BufferGeometry()
        g.setAttribute('position', o.geometry.attributes.position)
        return g
      })
    const mesh = mergeGeometries(parts)
    mesh.boundsTree = new MeshBVH(mesh)
    shapes.set(node, mesh)
  }
  return shapes.get(node)
}
function intersect(a, b) {
  const m = a.matrixWorld.clone().invert().multiply(b.matrixWorld)
  return collider(a).boundsTree.intersectsGeometry(collider(b), m)
}
// Moving, non-adjacent shells. Mating surfaces and telescoping sleeves are not collision pairs.
const pairs = []
const node = (name) => root.getObjectByName(name)
for (const side of ['left', 'right']) {
  const limb = (n) => node(side + '.' + n)
  for (const wing of ['lowerWing', 'upperWing']) {
    for (const arm of ['bicep', 'bracer', 'hand', ...(side === 'right' ? ['ripper'] : [])]) {
      pairs.push([limb(wing), limb(arm)], [limb(wing).userData.links, limb(arm)])
    }
  }
  for (const target of ['bicep', 'bracer', 'hand', 'shin', 'thigh', 'boot']) {
    for (let i = 0; i < 3; i++) pairs.push([limb('reflector' + i), limb(target)])
    pairs.push([node('canopy'), limb(target)], [node('canopy').userData.links, limb(target)])
    pairs.push([limb('rail').userData.links, limb(target)])
  }
  for (const wing of ['lowerWing', 'upperWing']) {
    for (const near of ['boot', 'shin']) {
      pairs.push([limb(wing).userData.links, limb(near)], [limb(wing), limb(near)])
    }
  }
  pairs.push([limb('thigh'), limb('boot').userData.links.heel], [limb('shin'), node('helmet')])
}
pairs.push([node('canopy'), node('helmet')], [node('canopy').userData.links, node('helmet')])
for (const blade of node('helmet').userData.links) {
  pairs.push([node('canopy'), blade], [node('canopy').userData.links, blade])
}
console.log(pairs.length, 'pairs per sample')
for (const [i, a] of modes.slice(0, 3).entries())
  for (const b of modes.slice(i + 1, 3)) {
    const hits = {}
    let min = Infinity
    for (let j = 0; j <= 100; j++) {
      seek(a, b, j / 100)
      for (const [p, q] of pairs)
        if (intersect(p, q)) {
          const key = [p, q].map((x) => x.name || x.parent.name + '-tip').join('/')
          ;(hits[key] ??= []).push(j)
        }
      const before = []
      root.traverse((o) => {
        if (o.isMesh) {
          const pos = o.geometry.attributes.position,
            e = o.matrixWorld.elements
          for (let n = 0; n < pos.count; n++)
            min = Math.min(min, pos.getX(n) * e[1] + pos.getY(n) * e[5] + pos.getZ(n) * e[9] + e[13])
        }
        before.push(...o.matrixWorld.elements)
      })
      seek(b, a, 1 - j / 100)
      let cursor = 0
      root.traverse((o) => {
        for (const v of o.matrixWorld.elements) assert(Math.abs(v - before[cursor++]) < 1e-8)
      })
    }
    assert(Number.isFinite(min))
    console.log(
      a,
      b,
      min,
      Object.fromEntries(Object.entries(hits).map(([k, v]) => [k, [Math.min(...v), Math.max(...v)]])),
    )
    if (Object.keys(hits).length || min < -0.005) process.exitCode = 1
  }
