import * as T from 'three'
import { V, mat, mesh, ball, cyan, gold, TAU, PI, clamp } from './model.js'
const white = 0xfffaf2
const ringG = new T.RingGeometry(0.965, 1, 72)
const tubeG = new T.CylinderGeometry(1, 1, 1, 6)
const unitQuad = new T.PlaneGeometry(1, 1)
const coreG = new T.IcosahedronGeometry(1, 1)
const axis = V(0, 1, 0)
export function line(o, a, b) {
  o.position.copy(a).lerp(b, 0.5)
  o.scale.y = a.distanceTo(b)
  o.quaternion.setFromUnitVectors(axis, V().subVectors(b, a).normalize())
  return o
}
export function effects(scene) {
  const parts = [],
    fx = []
  const particle = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 1350)
  particle.frustumCulled = false
  scene.add(particle)
  const obj = new T.Object3D(),
    color = new T.Color()
  const transparent = (c) =>
    new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T.DoubleSide })
  function track(o, duration, tick, dispose = false, complete) {
    scene.add(o)
    fx.push({ o, duration, tick, dispose, complete, t: 0 })
    tick(0)
    return o
  }
  // Camera-facing additive falloff. No texture or post-processing pass.
  function glowAt(parent, c, size) {
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { hue: { value: new T.Color(c) }, alpha: { value: 1 } },
      vertexShader: `varying vec2 v;
        void main(){ v=uv*2.-1.;
          vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
          center.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
          gl_Position=projectionMatrix*center;
        }`,
      fragmentShader: `uniform vec3 hue;uniform float alpha;varying vec2 v;
        void main(){float r=max(0.,1.-length(v));gl_FragColor=vec4(hue,alpha*r*r);}`,
    })
    const quad = mesh(parent, unitQuad, m)
    quad.scale.setScalar(size)
    return quad
  }
  function flare(p, c, size, d = 0.18) {
    const o = glowAt(null, c, size)
    o.position.copy(p)
    return track(o, d, (t) => {
      o.scale.setScalar(size * (0.55 + Math.sin(t * PI) * 0.52))
      o.material.uniforms.alpha.value = (1 - t) * 1.6
    })
  }
  function explode(p, r = 1) {
    flare(p, 0xff621c, 8 * r, 0.36)
    for (let i = 0; i < 3; i++) {
      const o = mesh(null, coreG, transparent([0xffeb9a, 0xff9517, 0xff4412][i]))
      const v = V(Math.sin(i * 3.9) * 1.55, i * 0.66, i * 0.65)
      track(o, 0.23 + i * 0.07, (t) => {
        const phase = clamp(t - i * 0.12, 0, 1)
        o.position.copy(p).addScaledVector(v, r * (phase + 0.5))
        o.scale.setScalar(r * (1.6 - i * 0.27) * Math.sin(phase * PI))
        o.material.opacity = 1 - t * t
      })
    }
  }
  function streak(p, q, c, d, r) {
    const a = V(),
      b = V()
    const o = mesh(null, tubeG, transparent(c))
    o.scale.x = o.scale.z = r
    track(o, d, (t) => {
      a.lerpVectors(p, q, t)
      b.lerpVectors(p, q, Math.min(1, t + 0.25))
      line(o, a, b)
      o.material.opacity = 1 - t * t
    })
  }
  let meteorCount = 0
  function meteors(at, narrow) {
    // The leftover fragments fan out from the last contact even after the last target dies.
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10
      const bend = V(Math.cos(a + 0.84) * 15 * narrow, 6 + Math.sin(a + 0.84) * 9, 13)
      const end = at.clone().add(V(narrow * 26 * Math.cos(a), 6 + 14 * Math.sin(a), -28))
      const tail = trail(0xffce52, 1.7)
      const o = mesh(null, coreG, transparent(0xfff6b3))
      o.scale.setScalar(0.37)
      meteorCount++
      track(
        o,
        0.72 + i * 0.019,
        (t) => {
          o.position.lerpVectors(at, end, t * t).addScaledVector(bend, Math.sin(t * PI))
          tail.push(o.position)
        },
        false,
        () => {
          meteorCount--
          tail.stop()
        },
      )
    }
  }
  function ring(p, c = gold, r = 4, d = 0.42, horizontal = false) {
    const o = mesh(null, ringG, transparent(c))
    o.position.copy(p)
    if (horizontal) o.rotation.x = -PI / 2
    return track(o, d, (t) => {
      o.scale.setScalar(r * (1 - (1 - t) ** 2) + 0.01)
      o.material.opacity = 1 - t * t
    })
  }
  function ray(a, b, c = cyan, width = 0.15, d = 0.22) {
    for (const [col, r] of [
      [c, width * (c === cyan ? 1.75 : 2.3)],
      [white, width * (c === cyan ? 0.56 : 1)],
    ]) {
      const o = line(mesh(null, tubeG, transparent(col)), a, b)
      o.material.color.multiplyScalar(col === cyan ? 1.84 : 3.1)
      track(o, d, (t) => {
        o.scale.x = o.scale.z = r * (1 - t * 0.9)
        o.material.opacity = (col === white ? 1 : 0.56) * (1 - t * t)
      })
    }
  }
  function burst(p, c = gold, n = 45, s = 1, v = V(), spark = false) {
    for (let i = 0; i < n; i++) {
      const vel = V()
        .randomDirection()
        .multiplyScalar((4 + Math.random() * 16) * s)
        .add(v)
      parts.push({
        p: p.clone(),
        spark,
        vel,
        c: i % 4 ? c : white,
        t: 0,
        d: (0.25 + Math.random() * 0.44) * s,
        r: (0.024 + Math.random() * 0.085) * Math.min(s, 1.2),
      })
    }
    if (parts.length > 1350) parts.splice(0, parts.length - 1350)
  }
  function trail(c = white, width = 1) {
    const N = 32,
      arr = new Float32Array(N * 6),
      idx = []
    for (let j = 2; j < N * 2; j += 2) idx.push(j - 2, j - 1, j, j, j - 1, j + 1)
    const g = new T.BufferGeometry()
    g.setIndex(idx)
    g.setAttribute('position', new T.BufferAttribute(arr, 3))
    const o = mesh(scene, g, transparent(c))
    o.frustumCulled = false
    const path = []
    function push(p, drift = 0) {
      if (drift) for (const prev of path) prev.z += drift
      path.unshift(p.clone())
      if (path.length > N) path.pop()
      for (let i = 0; i < path.length; i++) {
        const a = path[i],
          b = path[Math.max(i - 1, 0)],
          x = b.x - a.x,
          y = b.y - a.y
        const w = drift
          ? 0.026 * (1 - i / N)
          : (width * (0.021 + 0.083 * Math.sin((i / N) * PI))) / (Math.hypot(x, y) || 1)
        if (drift) {
          arr.set([a.x - w, a.y, a.z, a.x + w, a.y, a.z], 6 * i)
          continue
        }
        arr.set([a.x - y * w, a.y + x * w, a.z, a.x + y * w, a.y - x * w, a.z], 6 * i)
      }
      g.setDrawRange(0, (path.length - 1) * 6)
      g.attributes.position.needsUpdate = true
    }
    return { push, stop: () => track(o, 0.39, (t) => (o.material.opacity = 1 - t), true) }
  }
  const forward = V(0, 0, 1),
    direction = V()
  function update(dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]
      f.t += dt
      if (f.t >= f.duration) {
        f.o.removeFromParent()
        f.o.material.dispose()
        if (f.dispose) f.o.geometry.dispose()
        fx.splice(i, 1)
        f.complete?.()
      } else f.tick(f.t / f.duration)
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const a = parts[i]
      a.t += dt
      if (a.t > a.d) {
        parts.splice(i, 1)
        continue
      }
      a.p.addScaledVector(a.vel, dt)
      a.vel.y -= dt * 9
      a.vel.multiplyScalar(Math.exp(-dt * 2.2))
      obj.position.copy(a.p)
      obj.scale.set(a.r, a.r, a.r * 2.6).multiplyScalar(1 - a.t / a.d)
      if (a.spark) {
        obj.scale.set(0.024, 0.024, 0.32 * (1 - a.t / a.d))
        obj.quaternion.setFromUnitVectors(forward, direction.copy(a.vel).normalize())
      } else obj.rotation.set(a.t * 8, a.t * 12, i)
      obj.updateMatrix()
      particle.setMatrixAt(i, obj.matrix)
      particle.setColorAt(i, color.set(a.c).multiplyScalar(3.6))
    }
    particle.count = parts.length
    particle.instanceMatrix.needsUpdate = true
    if (particle.instanceColor) particle.instanceColor.needsUpdate = true
  }
  particle.count = 0
  return {
    slash(p, hit, narrow) {
      for (let i = -1; i <= 1; i++) {
        const o = mesh(null, new T.RingGeometry(3.465, 3.725, 48, 1, -1.27, 2.54), transparent(0xffb01d))
        o.material.color.multiplyScalar(3.4)
        o.rotation.z = 0.68
        track(
          o,
          0.407,
          (t) => {
            o.position.lerpVectors(p, hit, 1 - (1 - t) ** 2).add(V(-2 + i * 0.63, 1 - i * 0.61, 0))
            o.scale.set((0.53 + 1.15 * t) * narrow, 1.76 + t, 1)
            o.material.opacity = 1 - t * t
          },
          true,
        )
      }
    },
    burst,
    ray,
    ring,
    trail,
    update,
    streak,
    flare,
    explode,
    glowAt,
    meteors,
    get count() {
      return fx.length + parts.length
    },
    get meteorCount() {
      return meteorCount
    },
    clear() {
      while (fx.length || parts.length) update(99)
    },
  }
}
