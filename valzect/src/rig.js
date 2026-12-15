import * as T from 'three'
import {
  joint,
  plate,
  shaft,
  hub,
  slit,
  trim,
  both,
  rad,
  red,
  wine,
  dark,
  black,
  steel,
  silver,
  gold,
  bronze,
  light,
  weld,
} from './forge.js'
import * as A from './armor.js'
import * as F from './flight.js'

const mix = T.MathUtils.lerp,
  ease = T.MathUtils.smoothstep
export const modes = ['rave', 'scylla', 'astraea', 'split']
function pose(p, x, y, z, rx = 0, ry = 0, rz = 0, order = 'XYZ') {
  p.position.set(x, y, z)
  p.rotation.set(rx * rad, ry * rad, rz * rad, order)
}
// Sliding yokes are bound to the two moving sockets, including during separation.
function yoke(p) {
  for (const s of both) {
    shaft(p, steel, s * 0.073, 0.5, 0, 0.062, 0.999)
    shaft(p, bronze, s * 0.073, 0.378, 0, 0.075, 0.289)
  }
  for (const end of [0, 1]) shaft(p, dark, 0, end, 0, 0.135, 0.39, 'x')
  plate(
    p,
    dark,
    0.058,
    [
      [-0.162, -0.057],
      [0.157, -0.057],
      [0.146, 0.67],
      [0, 0.849],
      [-0.146, 0.67],
    ],
    0.064,
    0.134,
  )
  plate(
    p,
    red,
    0.116,
    [
      [-0.158, 0.041],
      [0.16, 0.073],
      [0.127, 0.417],
      [0, 0.544],
      [-0.13, 0.316],
    ],
    0.084,
  )
}
function link(p, a, b, width) {
  p.position.copy(a)
  const axis = b.clone().sub(a)
  p.scale.set(width, Math.max(0.001, axis.length()), width)
  p.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
}
function track(p) {
  for (let i = -1; i <= 1; i++) {
    shaft(p, dark, 0, i * 0.484, 0, 0.308, 0.381, 'x')
    hub(p, 0.174, i * 0.484, 0, 0.206)
  }
  for (const side of both) {
    const edge = joint(p, side * 0.193, 0, 0)
    edge.rotation.y = side * Math.PI * 0.5
    plate(
      edge,
      wine,
      0,
      [
        [-0.313, -0.469],
        [-0.212, -0.714],
        [0.127, -0.774],
        [0.227, -0.355],
        [0.224, 0.458],
        [-0.261, 0.628],
      ],
      0.054,
    )
    plate(
      edge,
      red,
      0.043,
      [
        [-0.267, -0.223],
        [-0.184, -0.713],
        [-0.029, -0.531],
        [0.099, 0.281],
        [-0.219, 0.564],
      ],
      0.082,
    )
    for (let k = -1; k <= 1; k++) hub(edge, 0.096, 0.478 * k, 0.072, 0.115, 'z')
  }
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11,
      q = joint(p, 0, 0.841 * Math.sin(a), 0.349 * Math.cos(a))
    q.rotation.x = -Math.atan2(0.349 * Math.sin(a), 0.841 * Math.cos(a))
    trim(
      q,
      i % 2 ? dark : black,
      0,
      [
        [-0.23, -0.09],
        [0.23, -0.09],
        [0.23, 0.09],
        [-0.23, 0.09],
      ],
      0.044,
    )
  }
}
export function buildRig() {
  const root = new T.Group(),
    moves = []
  const part = (name, build, parent = root) => {
    const p = joint(parent)
    p.name = name
    if (build) p.userData.links = build(p)
    return p
  }
  const chest = part('thorax', A.thorax),
    head = part('helmet', (p) => {
      const antenna = A.helmet(p)
      shaft(p, dark, 0, -0.084, -0.021, 0.201, 0.647)
      shaft(p, steel, 0, -0.163, 0, 0.223, 0.082)
      return antenna
    }),
    waist = part('spine', A.waist),
    hips = part('pelvis', A.pelvis)
  const nose = part('canopy', F.prow),
    back = part('keel')
  const bridge = part('dorsal-carriage', (q) => {
    for (const s of both) {
      shaft(q, steel, s * 0.226, 0.5, 0, 0.102, 0.992)
      shaft(q, bronze, s * 0.226, 0.222, 0, 0.142, 0.437)
      shaft(q, dark, s * 0.226, 0.838, 0, 0.125, 0.332)
      const shell = joint(q)
      shell.scale.x = s
      plate(
        shell,
        red,
        0.091,
        [
          [0, 0.085],
          [0.368, -0.017],
          [0.418, 0.458],
          [0.119, 0.932],
          [0, 0.758],
        ],
        0.183,
        0.315,
      )
    }
  })
  for (const s of both) {
    const q = joint(back)
    q.scale.x = s
    plate(
      q,
      red,
      0.25,
      [
        [0, 0.83],
        [0.363, 0.585],
        [0.281, -0.473],
        [0, -1.156],
      ],
      0.183,
      0.527,
    )
    plate(
      q,
      steel,
      0.331,
      [
        [0, 0.802],
        [0.195, 0.427],
        [0.037, -0.822],
      ],
      0.102,
    )
  }
  slit(back, light, 0.452, 0, -0.021, 0.144, 1.693)
  moves.push(({ air: a, space: u, split: d, tank: g, jet: j, orb: o, lift: L }) => {
    const c = ease(a, 0.17, 0.68),
      h = ease(a, 0.055, 0.37),
      n = ease(a, 0.15, 0.766),
      k = ease(a, 0.462, 0.811)
    pose(chest, g.x, mix(7.3 + L, 3.52, c) + g.y, mix(0, 1.39, c) + g.z, -90 * c)
    pose(head, g.x, mix(8.1 + L, 3.375, c) - h * (1 - c) * 1.146 + g.y, mix(0.08, 0.945, c) + g.z, -90 * c)
    // Fold the crown back along the helmet before retracting the neck.
    head.userData.links.forEach((blade) => {
      const retract = ease(a, 0, 0.203)
      blade.rotation.set(-0.648 * retract, 1.235 * retract, 0.16 * retract)
    })
    pose(waist, o.x, mix(6.5 + L, 3.25, c) + o.y, mix(0, 0.34, c) + o.z, 90 * c)
    pose(hips, g.x, mix(5.9 + L, 3.26, c) + g.y, mix(0, -0.25, c) + g.z, 90 * c)
    pose(back, o.x, mix(7.304 + L, 3.71, c) + o.y, mix(-1.04, -1.03, c) + o.z, 90 * c, 180)
    // Swing the dorsal rail out before extending either nested section.
    pose(
      nose,
      j.x,
      mix(7.667 + L, 3.46, n) + 1.002 * Math.sin(Math.PI * n) + j.y,
      mix(-0.814, 1.935, n) -
        0.765 * Math.sin(Math.PI * n) -
        0.491 * Math.sin(Math.PI * ease(a, 0.117, 0.423)) +
        j.z -
        0.039 * d,
      270 * ease(a, 0.156, 0.624),
      0,
      0,
    )
    nose.scale.set(0.563 + 0.437 * n, 0.716 + 0.284 * n, 0.468 + 0.532 * n)
    const start = new T.Vector3(0, -0.498, 0.025).applyEuler(chest.rotation).add(chest.position)
    start.lerp(new T.Vector3(0, j.y + 3.37, j.z - 1.767), d)
    const delta = nose.position.clone().sub(start)
    bridge.position.copy(start)
    bridge.scale.y = delta.length()
    bridge.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
    pose(nose.userData.links, 0, -0.126 - 2.016 * k, 0)
    chest.scale.z = 1 - 0.204 * c
    hips.scale.z = 1 - 0.287 * c
  })
  for (const s of both) {
    const side = part(s === -1 ? 'right' : 'left')
    side.scale.x = s
    const create = (name, b) => part(side.name + '.' + name, b, side)
    const shoulder = create('pauldron', A.shoulder),
      arm = create('bicep', A.bicep),
      fore = create('bracer', A.bracer)
    const hand = create('hand', A.hand),
      claws = s < 0 ? create('ripper', A.ripper) : null
    const thigh = create('thigh', A.thigh),
      leg = create('shin', A.shin),
      boot = create('boot', A.foot)
    const sweep = create('wingYoke', yoke),
      liftRail = create('railLift', yoke),
      armLink = create('shoulderLink', yoke)
    const spine = create('nacelle', (p) => {
      yoke(p)
      for (const side of both) {
        const q = joint(p)
        q.scale.x = side
        plate(
          q,
          wine,
          0.133,
          [
            [0, -0.171],
            [0.269, 0.013],
            [0.28, 0.651],
            [0.156, 1.028],
            [0, 0.921],
          ],
          0.104,
          0.286,
        )
        plate(
          q,
          red,
          0.189,
          [
            [0.117, 0.503],
            [0.294, 0.276],
            [0.216, 1.071],
            [0.054, 0.872],
          ],
          0.065,
          0.151,
        )
        for (let i = 0; i < 5; i++)
          trim(
            q,
            steel,
            0.223,
            [
              [0.045, 0.245 + i * 0.043],
              [0.136, 0.199 + i * 0.043],
              [0.136, 0.217 + i * 0.043],
              [0.045, 0.269 + i * 0.043],
            ],
            0.021,
            0.003,
          )
      }
    })
    const duct = create('intake', F.inlet)
    const lower = create('lowerWing', (p) => F.wing(p, false)),
      upper = create('upperWing', (p) => F.wing(p, true))
    const engine = create('engine', F.engine),
      fan = create('fan', F.fan),
      rail = create('rail', F.rail)
    const bogies = [create('forwardTrack', track), create('aftTrack', track)]
    const bits = [0, 1, 2].map((i) => create('reflector' + i, F.bit))
    const tail = create('fin', (q) => {
      plate(
        q,
        red,
        0.057,
        [
          [-0.58, -0.64],
          [0.404, 1.318],
          [0.61, 1.48],
          [0.428, -0.539],
        ],
        0.099,
        0.177,
      )
      plate(
        q,
        silver,
        0.135,
        [
          [-0.295, -0.233],
          [0.359, 1.097],
          [0.173, 0.186],
        ],
        0.034,
      )
      plate(
        q,
        wine,
        0.094,
        [
          [0.173, -0.279],
          [0.57, 1.376],
          [0.369, 0.032],
        ],
        0.102,
      )
    })
    const damper = create('kneeDamper', (q) => {
      shaft(q, steel, 0, 0.5, 0, 0.066, 0.999)
      shaft(q, bronze, 0, 0.223, 0, 0.098, 0.451)
      for (const y of [0.027, 0.166, 0.426, 0.957]) shaft(q, dark, 0, y, 0, 0.107, 0.046)
    })
    const booster = create('vernier', (q) => {
      shaft(q, dark, 0, 0, 0, 0.154, 0.84, 'y', 0.574)
      shaft(q, silver, 0, -0.226, 0, 0.172, 0.126)
      shaft(q, bronze, 0, -0.362, 0, 0.163, 0.102)
      shaft(q, light, 0, -0.481, 0, 0.112, 0.29, 'y', 1.4)
    })
    moves.push(({ air: a, space: u, split: d, tank: g, jet: j, orb: o, lift: L }) => {
      const c = ease(a, 0.17, 0.68),
        r = ease(a, 0.08, 0.65),
        m = ease(a, 0.27, 0.83),
        f = ease(a, 0.5, 0.91)
      const free = Math.sin(Math.PI * ease(a, 0, 0.87)),
        spread = ease(u, 0, 0.69)
      const x = (t) => g.x * s + t,
        y = (t) => t + g.y,
        z = (t) => t + g.z
      const ax = 1.349 + 0.772 * free
      pose(
        shoulder,
        x(mix(ax, 1.308, r) - 0.175 * d),
        y(mix(7.65 + L, 3.454, r)),
        z(mix(0, 0.468, r) - 0.196 * d),
        -90 * r,
        0,
        44 * r - 36 * d,
      )
      shoulder.scale.set(1 - 0.233 * r, 1 - 0.203 * r, 1 - 0.288 * r)
      const armX = mix(ax, 1.354, r) + 0.073
      const ay = mix(7.55 + L, 3.186, r),
        az = mix(0, 1.181, r)
      const bend = 22 + free * 29 + spread * 6
      pose(arm, x(armX), y(ay), z(az), 90 * r, 0, bend * (1 - r))
      const ex = armX + 1.14 * Math.sin(bend * (1 - r) * rad),
        ey = ay - 1.14 * Math.cos(bend * (1 - r) * rad) * Math.cos((r * Math.PI) / 2),
        ez = az - 1.14 * Math.sin((r * Math.PI) / 2) * Math.cos(bend * (1 - r) * rad)
      pose(
        fore,
        x(ex),
        y(ey + 0.246 * d),
        z(ez + 1.383 * d),
        mix(-15, 90, m) - 180 * d,
        0,
        mix(7 + 14 * spread, 0, m),
      )
      const wrist = new T.Vector3(0, -1.31, 0).applyEuler(fore.rotation).add(fore.position)
      hand.position.copy(wrist)
      hand.rotation.copy(fore.rotation)
      hand.userData.links.forEach(
        (p, i) => (p.rotation.z = -0.422 - 0.06 * i + 0.61 * spread - 0.316 * ease(a, 0, 0.2)),
      )
      if (claws) {
        claws.position
          .copy(fore.position)
          .add(new T.Vector3(0.293 - 0.194 * m, -0.146, 0.192 + 0.185 * d).applyEuler(fore.rotation))
        claws.rotation.copy(fore.rotation)
        claws.rotation.y = -0.894 + m * 2.507 - d * 1.891
        claws.userData.links.forEach(
          (q, i) => (q.rotation.x = (1 - i) * (0.112 + 0.144 * spread - 0.107 * m + 0.038 * d)),
        )
        claws.rotation.z += d * 0.276
        claws.scale.y = 1 - 0.37 * m + 0.279 * d
      }
      const b = ease(a, 0.33, 0.79),
        k = ease(a, 0.51, 0.893)
      const hipX = mix(0.586, 0.791, b),
        hipY = mix(5.9 + L, 3.287, c),
        hipZ = mix(0, -0.259, c)
      pose(thigh, x(hipX), y(hipY), z(hipZ), 90 * b + 27 * Math.sin(b * Math.PI), 0, 17 * (1 - b))
      thigh.scale.y = 1 + 0.046 * (1 - b)
      const knee = new T.Vector3(0, -2.15 * thigh.scale.y, 0).applyEuler(thigh.rotation).add(thigh.position)
      leg.position.copy(knee)
      leg.position.y -= 0.29 * d
      leg.scale.y = 1 + 0.008 * (1 - k)
      leg.rotation.set((90 * k - 21 * Math.sin(k * Math.PI) + 180 * d) * rad, 0, (1 - k) * 0.129)
      const rodStart = new T.Vector3(0, -1.556, -0.49).applyEuler(thigh.rotation).add(thigh.position)
      const rodEnd = new T.Vector3(0, -0.591, -0.588).applyEuler(leg.rotation).add(leg.position)
      link(damper, rodStart, rodEnd, 1)
      const ankle = new T.Vector3(0, -2.6 * leg.scale.y, 0).applyEuler(leg.rotation).add(knee)
      boot.position.copy(ankle)
      boot.rotation.set(f * Math.PI * 0.5 + d * Math.PI, (1 - f) * 0.27, 0)
      boot.userData.links.toe.rotation.x = -f * 1.26
      boot.userData.links.heel.rotation.x = f * 1.11
      boot.scale.set(1, 1 - f * 0.436, 1 - f * 0.287)
      booster.position
        .copy(knee)
        .add(new T.Vector3(0.337 + 0.235 * spread, -1.056, -0.295).applyEuler(leg.rotation))
      booster.rotation.copy(leg.rotation)
      booster.rotation.z += spread * 0.28
      // Tread packs slide from the upper arms and calves to the four corners.
      for (const [i, pack] of bogies.entries()) {
        const ref = i ? leg : arm
        const at = new T.Vector3(0, i ? -0.872 : -0.591, -0.112).applyEuler(ref.rotation).add(ref.position)
        pack.position.copy(at).lerp(new T.Vector3(x(1.274), y(2.74), z(i ? -1.52 : 1.674)), d)
        pack.rotation.copy(ref.rotation)
        pack.scale.set(0.484 + 0.998 * d, 0.516 + 0.758 * d, 0.516 + 0.716 * d)
      }
      const w = ease(a, 0.405, 0.976),
        v = ease(a, 0.174, 0.781),
        up = ease(u, 0.08, 0.733)
      pose(
        duct,
        j.x * s + mix(0.739, 1.273, v) - 0.59 * d,
        j.y + mix(7.378 + L, 3.497, c),
        j.z + mix(-0.552, 2.16, v) - 1.39 * d,
        90 * (1 - v),
        0,
        0,
      )
      duct.scale.set(0.735 + 0.265 * v, 0.749 + 0.251 * v, 0.539 + 0.461 * v)
      pose(
        lower,
        j.x * s +
          mix(1.066, 2.183, w) +
          0.635 * Math.sin(Math.PI * w) +
          0.846 * Math.sin(Math.PI * ease(a, 0.277, 0.79)) -
          0.859 * d,
        j.y + mix(5.901 + L, 3.384, c),
        j.z + mix(-0.627, -2.327, w) - 1.48 * Math.sin(Math.PI * ease(a, 0.129, 0.92)) + 2.13 * d,
        -90 * w,
        0,
        mix(-61 + 21 * spread, -30, w),
        'XZY',
      )
      lower.userData.links.position.x = 0.237 + 1.121 * w + 0.68 * spread
      pose(
        upper,
        j.x * s + mix(1.022, 2.091, v) - 0.916 * d,
        j.y + mix(7.44 + L, 3.262, c),
        j.z + mix(-0.987, -2.51, v) + 2.243 * d,
        -90 * v,
        0,
        mix(69 - 36 * up, -22, v),
        'XZY',
      )
      upper.userData.links.scale.x = 0.407 + 0.31 * v + 0.593 * up
      upper.userData.links.position.x = 0.358 + 0.687 * up + 0.451 * v
      upper.scale.y = 0.664 + 0.336 * up + 0.282 * v
      pose(
        fan,
        o.x * s + mix(1.07, 1.199, v) - 0.532 * d,
        o.y + mix(7.248 + L, 3.328, c),
        o.z + mix(-0.683, -0.743, v) + 0.742 * d,
        -90 * v,
        0,
        mix(67 - 35 * up, -10, v),
        'XZY',
      )
      fan.scale.set(0.414 + 0.586 * v + 0.474 * up, 0.296 + 0.704 * v + 0.364 * up, 0.777)
      pose(
        engine,
        j.x * s + mix(0.647, 0.785, k),
        j.y + mix(7.3 + L, 3.353, c),
        j.z + mix(-0.917, -5.346, b) + 3.97 * d,
        0,
        180,
      )
      pose(
        tail,
        j.x * s + mix(1.071, 1.337, f),
        j.y + mix(7.904 + L, 3.97, c),
        j.z + mix(-0.739, -3.57, b) + 2.661 * d,
        0,
        90,
        -14,
        'ZXY',
      )
      const ar = ease(u, 0.266, 0.873)
      pose(
        rail,
        o.x * s + mix(0.728, 0.428, v) + 0.516 * ar + 0.243 * d,
        o.y + mix(7.44 + L, 4.162, c) + 1.213 * ar + 0.731 * Math.sin(Math.PI * ease(a, 0.378, 0.95)),
        o.z + mix(-0.935, -2.566, v) + 3.13 * d,
        90 * v,
        0,
        -ar * 2,
      )
      rail.userData.links.position.y = -0.663 + 0.865 * v + 1.384 * ar + 1.016 * d
      const hub = lower.position.clone()
      const hipAnchor = hips.position.clone()
      hipAnchor.x = hips.position.x * s + 0.613
      hipAnchor.z -= 0.145
      hipAnchor.lerp(new T.Vector3(j.x * s + 0.534, j.y + 3.386, j.z - 0.224), d)
      const socket = engine.position.clone()
      socket.z += 0.531
      link(sweep, hipAnchor.lerp(socket, 0.48 * w), hub, 1.317)
      const chestAnchor = chest.position.clone()
      chestAnchor.x = chestAnchor.x * s + 0.799
      link(armLink, chestAnchor, shoulder.position, 1.254)
      link(spine, socket, upper.position, 1.499)
      const rack = back.position.clone()
      rack.x = rack.x * s + 0.19
      link(liftRail, rack, rail.position, 1.271)
      bits.forEach((bit, i) => {
        const launch = ease(u, 0.536 + i * 0.073, 0.857 + 0.07 * i)
        const dock = new T.Vector3(0.537 + i * 0.592, -0.168, -0.271)
          .multiply(upper.scale)
          .applyEuler(upper.rotation)
          .add(upper.position)
        dock.lerp(new T.Vector3(o.x * s + 1.226 + i * 0.767, o.y + 3.812, o.z + 0.653 - i * 0.392), d)
        bit.position
          .copy(dock)
          .lerp(
            new T.Vector3(3.792 + Math.abs(1 - i) * 0.54, 7.795 - 1.329 * i, -0.053 + 0.242 * i),
            launch,
          )
        bit.rotation.set(
          -v * 1.571 * (1 - launch) + 0.36 * d,
          0,
          mix(-0.312 - 0.98 * v + 1.22 * d, 1.009 + 0.131 * i, launch),
        )
        bit.scale.setScalar(0.528 + 0.472 * launch + 0.303 * d)
      })
    })
  }
  root.traverse((p) => {
    const child = p.userData.links
    if (child) for (const node of child.isGroup ? [child] : Object.values(child)) node.userData.hinge = true
  })
  weld(root)
  function seek(from, to, t) {
    const weight = (name) => mix(+(from === name), +(to === name), t)
    const split = weight('split'),
      d = ease(split, 0.567, 1)
    const a = Math.min(
      1,
      weight('scylla') +
        split +
        Math.min(split * 0.94, 1 - split) * (from === 'scylla' || to === 'scylla' ? 0 : 1),
    )
    const u = ease(weight('astraea'), 0, 1) * (1 - ease(a, 0, 0.66))
    const lift = 1.98 * Math.sin(Math.PI * a) + 0.42 * u
    const state = {
      air: a,
      space: u,
      split: d,
      lift,
      tank: new T.Vector3(-4.184 * d, -1.62 * d, 1.671 * d),
      jet: new T.Vector3(0, 3.265 * d, -1.736 * d),
      orb: new T.Vector3(4.45 * d, -1.35 * d, 0.279 * d),
    }
    moves.forEach((fn) => fn(state))
    const boost = Math.sin(Math.PI * ease(a, 0.239, 0.86))
    const pitch = 0.418 * Math.sin(Math.PI * ease(a, 0.179, 0.742))
    root.rotation.x = pitch
    root.position.set(0, 1.58 * boost + 5 * (1 - Math.cos(pitch)), -5 * Math.sin(pitch))
    root.updateMatrixWorld(true)
  }
  seek('rave', 'rave', 0)
  return { root, seek }
}
