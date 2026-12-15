import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { put, batch } from './forge.js'

export function studio(canvas, combat = false) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.87
  renderer.info.autoReset = false
  renderer.shadowMap.enabled = !combat
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(28, 1, 0.1, 160)
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(room, 0.035).texture
  room.dispose()
  pmrem.dispose()
  const composer = new EffectComposer(
    renderer,
    new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: combat ? 0 : 4 }),
  )
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.145, 0.08, 1.86)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const key = new T.DirectionalLight(),
    fill = new T.DirectionalLight(),
    rim = new T.DirectionalLight()
  key.position.set(-5, 9, 5)
  fill.position.set(6, 1, 4)
  rim.position.set(2, 5, -5)
  scene.add(key, fill, rim)
  key.position.set(-9, 20, 9)
  key.target.position.y = 4
  scene.add(key.target)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.normalBias = 0.014
  key.shadow.bias = -0.00012
  key.shadow.radius = 3
  Object.assign(key.shadow.camera, { left: -9, right: 9, bottom: -9, top: 9, near: 1, far: 42 })
  key.shadow.camera.updateProjectionMatrix()
  const bg = new T.Mesh(
    new T.SphereGeometry(100, 40, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { tint: { value: new T.Color() } },
      vertexShader:
        'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v; uniform vec3 tint;
      void main(){float y=normalize(v).y; gl_FragColor=vec4(tint*(.047+.094*exp(-abs(y+.08)*6.)),1.);}`,
    }),
  )
  scene.add(bg)
  const platform = new T.Group()
  scene.add(platform)
  const enamel = new T.MeshStandardMaterial({
    color: 0x263644,
    roughness: 0.76,
    metalness: 0.47,
    envMapIntensity: 0.27,
  })
  const rimMat = new T.MeshStandardMaterial({ color: 0x71889a, roughness: 0.4, metalness: 0.88 })
  const obsidian = new T.MeshStandardMaterial({ color: 0x080d15, metalness: 0.56, roughness: 0.51 })
  const neon = new T.MeshBasicMaterial({ color: new T.Color(0.11, 1.5, 1.68) })
  for (const [r, y, h, mat] of [
    [4.46, -0.38, 0.2, obsidian],
    [4.38, -0.27, 0.068, rimMat],
    [4.33, -0.217, 0.05, neon],
    [4.38, -0.178, 0.061, obsidian],
    [4.34, -0.109, 0.084, rimMat],
    [4.24, -0.047, 0.082, enamel],
  ]) {
    put(platform, new T.CylinderGeometry(r - 0.04, r, h, 144), mat, 0, y, 0)
  }
  for (const [r, m, t] of [
    [4.18, rimMat, 0.024],
    [4.056, neon, 0.011],
    [3.977, obsidian, 0.036],
    [3.22, obsidian, 0.022],
    [3.104, rimMat, 0.012],
    [2.76, obsidian, 0.01],
  ]) {
    const o = put(platform, new T.TorusGeometry(r, t, 6, 160), m, 0, -0.005, 0)
    o.rotation.x = Math.PI / 2
  }
  for (let i = 0; i < 96; i++) {
    const a = (i * Math.PI) / 48,
      wide = i % 4 === 0
    const o = put(
      platform,
      new T.PlaneGeometry(wide ? 0.023 : 0.014, wide ? 0.729 : 0.158),
      i % 12 === 0 ? neon : obsidian,
      0,
      -0.004,
      0,
    )
    o.rotation.set(-Math.PI / 2, 0, a)
    o.position.set(-Math.sin(a) * (wide ? 3.59 : 3.864), -0.004, -Math.cos(a) * (wide ? 3.59 : 3.864))
  }
  batch(platform)
  platform.children.forEach((o) => (o.receiveShadow = true))
  const ground = put(
    scene,
    new T.PlaneGeometry(180, 180),
    new T.ShaderMaterial({
      uniforms: { tint: bg.material.uniforms.tint },
      vertexShader:
        'varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v; uniform vec3 tint;
    void main(){float r=length(v);float a=exp(-.012*pow(r-5.,2.))*smoothstep(4.1,6.3,r);
    gl_FragColor=vec4(tint*(.13+.52*a)+vec3(.057,.018,.003)*a*smoothstep(.5,10.,-v.x)+vec3(.03,.045,.059)*exp(-22.*abs(r-4.51)),1.);}`,
    }),
    0,
    -0.49,
    0,
  )
  ground.rotation.x = -Math.PI / 2
  const shadow = (x, w, d) => {
    const o = put(
      scene,
      new T.PlaneGeometry(w, d),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { power: { value: 0.86 } },
        vertexShader:
          'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 v;uniform float power; void main(){gl_FragColor=vec4(0.,0.,.002,power*exp(-dot(v,v)*19.));}',
      }),
      x,
      0.018,
      0.16,
    )
    o.rotation.x = -Math.PI / 2
    return o
  }
  const penumbra = shadow(0, 9, 7)
  const contact = [shadow(-1.55, 2.54, 3.716), shadow(1.55, 2.54, 3.716)]
  function lighting(i) {
    const [k, f, r, b, e] = [
      [0xffebdb, 0x9fcfff, 0x93ceff, 0x466680, 0.78],
      [0xff9850, 0xb2899d, 0xff6c2c, 0x914541, 0.87],
      [0xf8faff, 0xc6eaff, 0xffffff, 0x7895b4, 1.74],
      [0x9faaff, 0x5e9aff, 0x61faff, 0x19264b, 0.68],
    ][i]
    key.color.set(k)
    fill.color.set(f)
    rim.color.set(r)
    key.intensity = 3.88
    fill.intensity = 0.87
    rim.intensity = 2.3
    scene.environmentIntensity = e
    scene.environmentRotation.y = i * 0.85
    bg.material.uniforms.tint.value.set(b)
  }
  function resize(w, h) {
    const scale = combat ? Math.min(1.3, 1580 / w) : Math.min(1.65, Math.max(1, 1580 / w))
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    composer.setSize(Math.round(w * scale), Math.round(h * scale))
    bloom.setSize(Math.round(w * 0.74), Math.round(h * 0.74))
  }
  if (combat) {
    scene.remove(bg, platform, ground, penumbra, ...contact)
    camera.far = 420
    camera.fov = 55
    camera.updateProjectionMatrix()
  }
  // Soft-knee specular highlights leave HDR headroom for self-lit optics.
  const tuned = new Set()
  function draw() {
    if (!tuned.size)
      scene.traverse((o) => {
        if (!o.material?.isMeshStandardMaterial || tuned.has(o.material) || o.material === enamel) return
        tuned.add(o.material)
        o.material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          // Narrow studio softboxes reflected by the brushed clear surface.
          vec3 rv=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float blur=.014+roughnessFactor*.089;
          float strip=exp(-abs(dot(rv,normalize(vec3(.91,.27,.21)))-.42)/blur)
                    +exp(-abs(dot(rv,normalize(vec3(.33,-.84,.39)))+.71)/blur);
          outgoingLight+=strip*(.12+.88*metalnessFactor)*mix(vec3(.29,.38,.53),vec3(.96,.96,1.),max(rv.y,0.));
          vec3 reflection=max(outgoingLight-totalEmissiveRadiance,vec3(0.));
          float peak=max(reflection.r,max(reflection.g,reflection.b));
          outgoingLight=reflection/(1.+peak*.65)+totalEmissiveRadiance;
          #include <opaque_fragment>`,
          )
        }
      })
    platform.visible = ground.visible = penumbra.visible = !combat && camera.position.y >= 0
    for (const spot of contact) spot.visible = platform.visible
    renderer.info.reset()
    composer.render()
    const { calls, triangles } = renderer.info.render
    return { calls, triangles }
  }
  return { scene, camera, renderer, lighting, resize, draw, contact, bloom }
}
