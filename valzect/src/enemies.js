import * as T from 'three'
import {
  joint,
  plate,
  loft,
  shaft,
  hub,
  slit,
  put,
  weld,
  both,
  black,
  dark,
  steel,
  silver,
  bronze,
  gold,
  red,
} from './forge.js'
import { V, PI, TAU } from './model.js'
import { bit } from './flight.js'
const pulse = new T.MeshStandardMaterial({ emissive: new T.Color(5.5, 0.041, 0.334), color: 0xfc1756 })
const amber = new T.MeshStandardMaterial({ emissive: new T.Color(4.3, 1.02, 0.061) })
const navy = dark.clone()
navy.color.set(0x34375b)
const ceramic = silver.clone()
ceramic.color.set(0xb9cedf)
function mirror(p, fn) {
  for (const s of both) {
    const q = joint(p)
    q.scale.x = s
    fn(q, s)
  }
}
function ring(p, r, t, z, m, arc = TAU) {
  return put(p, new T.TorusGeometry(r, t, 6, Math.ceil((50 * arc) / TAU), arc), m, 0, 0, z)
}
function iris(p, r = 1) {
  const q = joint(p)
  q.scale.setScalar(r)
  shaft(q, black, 0, 0, 0, 0.85, 0.97, 'z')
  ring(q, 0.83, 0.119, 0.34, steel)
  ring(q, 0.732, 0.049, 0.452, pulse)
  for (let i = 0; i < 8; i++) {
    const a = joint(q)
    a.rotation.z = (i * PI) / 4
    plate(
      a,
      i % 2 ? navy : ceramic,
      0.523,
      [
        [-0.23, 0.675],
        [0.082, 0.985],
        [0.416, 0.773],
        [0.223, 0.486],
      ],
      0.148,
      0.33,
    )
    slit(a, amber, 0.631, 0.039, 0.807, 0.051, 0.169)
  }
  put(q, new T.OctahedronGeometry(0.533), pulse, 0, 0, 0.68).scale.y = 1.12
  slit(q, amber, 1.12, 0, 0, 0.224, 0.76)
}
function vane(q, color = silver) {
  plate(
    q,
    navy,
    -0.084,
    [
      [0.06, 0.28],
      [1.437, 0.977],
      [2.67, 1.28],
      [1.831, -0.028],
      [0.302, -0.447],
    ],
    0.38,
    0.39,
  )
  plate(
    q,
    color,
    0.163,
    [
      [0.291, 0.409],
      [1.263, 0.945],
      [2.708, 1.327],
      [1.518, 0.38],
      [0.424, -0.27],
    ],
    0.292,
    0.138,
  )
  plate(
    q,
    dark,
    0.303,
    [
      [0.418, -0.27],
      [1.01, 0.342],
      [2.08, 0.594],
      [1.356, 0.063],
    ],
    0.127,
  )
  plate(
    q,
    pulse,
    0.411,
    [
      [0.553, -0.159],
      [1.073, 0.24],
      [1.758, 0.423],
      [1.045, 0.138],
    ],
    0.046,
  )
  plate(
    q,
    steel,
    -0.17,
    [
      [0.806, 0.113],
      [1.842, 0.219],
      [2.273, -0.423],
      [1.167, -0.201],
    ],
    0.153,
  )
  for (let i = 0; i < 4; i++)
    slit(q, bronze, 0.356, 1.092 + i * 0.129, 0.633 + i * 0.042, 0.061, 0.214, -0.08)
}
function drone(kind) {
  const p = new T.Group()
  loft(p, dark, [
    [-0.966, 0.312, 0.567],
    [0, 1.573, 1.834],
    [0.636, 0.862, 1.479],
    [1.023, 0.231, 0.796],
  ])
  if (kind === 'interceptor') {
    mirror(p, (q) => {
      vane(q)
      plate(
        q,
        red,
        0.412,
        [
          [0.208, 0.308],
          [0.539, 0.596],
          [0.782, -0.218],
          [0.231, -0.86],
        ],
        0.23,
      )
    })
    iris(joint(p, 0, 0, 0.556), 0.673)
    p.scale.setScalar(0.94)
  } else if (kind === 'shield') {
    mirror(p, (q) => {
      const a = joint(q, 0.287, 0, 0)
      a.rotation.z = 0.328
      vane(a, bronze)
      plate(
        q,
        steel,
        0.622,
        [
          [0.15, 1.807],
          [1.889, 1.348],
          [2.247, -0.169],
          [0.469, -2.29],
          [0.152, -0.774],
        ],
        0.532,
        0.87,
      )
      plate(
        q,
        ceramic,
        1.08,
        [
          [0.266, 1.732],
          [1.711, 1.243],
          [1.837, 0.329],
          [0.356, -1.398],
        ],
        0.334,
        0.2,
      )
      plate(
        q,
        navy,
        1.41,
        [
          [0.337, 0.036],
          [1.822, 0.893],
          [1.496, -0.066],
          [0.404, -1.287],
        ],
        0.106,
      )
      slit(q, amber, 1.514, 0.791, -0.231, 0.168, 1.206, 0.71)
      for (let i = 0; i < 3; i++) slit(q, black, 1.37, 0.61 + i * 0.21, 1.073, 0.074, 0.397, 0.119)
    })
    iris(joint(p, 0, 0.184, 1.178), 0.594)
  } else {
    const c = joint(p)
    c.rotation.x = 0.77
    for (let i = 0; i < 5; i++)
      shaft(c, i % 2 ? bronze : steel, 0, -0.87 - i * 0.25, 0, 0.917 - i * 0.066, 0.27, 'y')
    for (let i = 0; i < 4; i++) {
      const a = joint(p)
      a.rotation.z = (i * PI) / 2 + PI / 4
      plate(
        a,
        ceramic,
        0.056,
        [
          [-0.29, 0.288],
          [-0.569, 1.346],
          [0, 2.149],
          [0.393, 1.123],
          [0.274, 0.278],
        ],
        0.386,
        0.9,
      )
      slit(a, pulse, 0.441, 0, 1.206, 0.145, 1.382)
    }
    iris(p, 1.16)
  }
  weld(p)
  return p
}
const prototypes = new Map()
export function scout(kind = 'interceptor') {
  if (!prototypes.has(kind)) prototypes.set(kind, drone(kind))
  return prototypes.get(kind).clone()
}
export function reflector() {
  if (!prototypes.has('bit')) {
    const p = new T.Group()
    bit(p)
    weld(p)
    prototypes.set('bit', p)
  }
  return prototypes.get('bit').clone()
}
function abutment(p) {
  loft(p, navy, [
    [-3, 4, 4],
    [0, 14, 9],
    [2, 12, 7],
    [4, 3, 4],
  ])
  mirror(p, (q) => {
    plate(
      q,
      steel,
      3,
      [
        [0.5, 2],
        [5.7, 3.9],
        [10, 1.8],
        [6, -2.1],
        [1, -3],
      ],
      1.413,
      6,
    )
    plate(
      q,
      ceramic,
      4.09,
      [
        [0.451, 1.3],
        [5.6, 4.26],
        [8.4, 2.57],
        [5.14, 0.186],
        [0.983, -1.249],
      ],
      1.074,
      1.4,
    )
    for (let i = 0; i < 5; i++)
      slit(q, pulse, 5.164, 3.15 + i * 0.532, 0.622 + i * 0.326, 0.221, 1.424, 0.512)
    for (let i = 0; i < 3; i++) {
      const foot = joint(q, 3 + i * 2.019, -0.962, -4.7 + i * 4.3)
      foot.rotation.y = -0.387 + i * 0.346
      plate(
        foot,
        black,
        0,
        [
          [0, 0],
          [6, 2],
          [8, 1],
          [7, -2],
          [1, -3],
        ],
        0.97,
        1.7,
      )
      plate(
        foot,
        ceramic,
        0.778,
        [
          [0.439, 0.121],
          [6.311, 3.867],
          [8.479, 1],
          [5.37, -1.549],
          [1, -2.36],
        ],
        1.11,
        1.656,
      )
      hub(foot, 6.7, 1, 1.21, 1.237, 'z')
      plate(
        foot,
        steel,
        0.012,
        [
          [5.32, 0.711],
          [8.338, 1.932],
          [10.762, -6.286],
          [8.993, -7.209],
          [7.127, -4.857],
        ],
        1.36,
        1.404,
      )
      plate(
        foot,
        navy,
        1.09,
        [
          [7.182, 0.176],
          [8.365, 0.361],
          [10.459, -6.181],
          [8.382, -4.363],
        ],
        0.51,
        0.32,
      )
      slit(foot, amber, 1.564, 8.564, -2.146, 0.297, 4.741, -1.792)
    }
    for (let i = 0; i < 4; i++) shaft(q, bronze, 3.031 + i * 0.776, 3.045, 0, 0.257, 2.55 + i * 0.527)
  })
}
function ark(p) {
  const keel = joint(p)
  keel.rotation.x = PI / 2
  loft(keel, steel, [
    [-11, 2, 1],
    [-4, 12, 6],
    [2, 10, 8],
    [8, 4, 4],
    [12, 0.36, 0.7],
  ])
  mirror(p, (q) => {
    for (let i = 0; i < 3; i++) {
      const w = joint(q, 2 + i * 6, 0.673 + i * 1.674, -3 - i * 3)
      w.rotation.z = -0.136 + i * 0.113
      w.scale.set(6.557 - i * 0.52, 4.233 - i * 0.429, 6.817)
      vane(w, i === 1 ? steel : ceramic)
    }
    for (let i = 0; i < 7; i++) {
      const f = joint(q, 3.435 + i * 1.851, -1.28 + i * 0.471, -1.387 * i)
      plate(
        f,
        navy,
        1,
        [
          [0, 1],
          [2, 1.2],
          [2.016, -1.17],
          [0.54, -3.142],
        ],
        0.95,
        4,
      )
      slit(f, pulse, 1.92, 1.027, -0.661, 0.171, 2.5, 0.121)
    }
    plate(
      q,
      silver,
      3,
      [
        [0.311, 1],
        [2.119, 7.931],
        [3.784, 2.816],
        [1.977, -4.147],
      ],
      1.672,
      6,
    )
    plate(
      q,
      navy,
      4,
      [
        [0.25, 2.78],
        [3.94, 3.492],
        [5.939, -1.261],
        [0.653, -5.315],
      ],
      1.178,
      1.41,
    )
  })
}
function crown(p) {
  ring(p, 16, 0.622, 0, steel)
  ring(p, 15, 0.143, 0.86, pulse)
  ring(p, 11.6, 0.116, -1.23, amber)
  for (let i = 0; i < 36; i++) {
    const a = joint(p)
    a.rotation.z = (i * TAU) / 36
    const major = i % 3 === 0
    plate(
      a,
      major ? ceramic : navy,
      0.612,
      [
        [-1.164, 13.451],
        [-1.273, 17.718],
        [0, major ? 22.773 : 18.763],
        [1.254, 16.673],
        [0.899, 13.237],
      ],
      1.199,
      2.611,
    )
    slit(a, major ? pulse : gold, 1.798, 0, 15.819, 0.251, 3.704)
    if (major) {
      plate(
        a,
        steel,
        0.23,
        [
          [-0.956, 14.127],
          [0.943, 13.671],
          [0.327, 8.359],
          [0, 6.799],
          [-0.636, 10.045],
        ],
        0.996,
        1.524,
      )
      if (i % 12 === 0) shaft(a, bronze, 0, 6.82, 0, 0.39, 10)
    }
  }
}
export function titan(stage) {
  const root = new T.Group(),
    body = joint(root),
    parts = []
  const level = [8, 5, 4.5][stage]
  ;[abutment, ark, crown][stage](body)
  weld(body)
  const layout = [
    [
      ['左脚', -10, 2, 6],
      ['右脚', 10, 2, 6],
    ],
    [
      ['護衛', -12, 2, 3],
      ['波動砲', 0, -5, 6],
      ['横風', 12, 2, 3],
    ],
    [
      ['天頂', 0, 12, 1],
      ['西極', -10.4, -6, 1],
      ['東極', 10.4, -6, 1],
    ],
  ][stage]
  for (const [i, [role, x, y, z]] of [...layout, ['炉心', 0, 0, [5.06, 10, 1][stage]]].entries()) {
    const core = role === '炉心',
      o = joint(root),
      max = core ? 240 + stage * 50 : 94 + stage * 17
    const scale = core ? 3.547 : 2.592
    iris(o, scale)
    for (let k = 0; k < (core ? 9 : 4); k++) {
      const blade = joint(o)
      blade.rotation.z = (k * TAU) / (core ? 9 : 4)
      blade.scale.setScalar(scale)
      plate(
        blade,
        core ? gold : steel,
        0.132,
        [
          [-0.215, 0.827],
          [0, 1.53],
          [0.431, 1.218],
          [0.262, 0.592],
        ],
        0.284,
        0.56,
      )
      slit(blade, pulse, 0.391, 0.13, 1.146, 0.085, 0.433, -0.162)
    }
    weld(o)
    parts.push({ o, p: V(), role, core, hp: max, max, r: scale * 1.1, boss: true, origin: V(x, y, z), i })
  }
  const shield = ring(root, 4.693, 0.083, layout.length === 2 ? 8 : stage === 1 ? 13 : 4, pulse)
  function animate(t) {
    root.position.y = level * root.scale.x + Math.sin(1.42 * t) * 0.633
    root.position.x = Math.sin(t * 0.61) * (stage ? 3.512 : 0.8)
    root.position.z = -[37, 42, 43][stage] + Math.sin(t * 0.94) * 3
    const turn = stage === 2 ? t * 0.221 : Math.sin(t * 0.77) * (stage ? 0.096 : 0.022)
    body.rotation.z = turn
    const locked = parts.some((a) => !a.core && a.hp > 0)
    shield.visible = locked
    for (const a of parts) {
      a.shield = locked && a.core
      a.o.position.copy(a.origin).applyAxisAngle(V(0, 0, 1), turn)
      a.o.rotation.z = (a.core ? -1 : 1) * t * (a.shield ? 0.28 : 0.817)
      a.p.copy(a.o.position).multiplyScalar(root.scale.x).add(root.position)
      a.p.z += a.r * root.scale.x
    }
  }
  return { root, body, parts, animate }
}
