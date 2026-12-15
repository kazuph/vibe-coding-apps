import * as T from 'three'
import { V, mesh, mat, box, group, PI, TAU } from './model.js'
import { weld, plate, steel, red, black } from './forge.js'
const noise = `
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float cloud(vec2 p){
 float h=0.,w=.54;
 for(int i=0;i<5;i++){h+=n(p)*w;p=mat2(1.78,-1.13,1.13,1.78)*p+13.;w*=.49;}return h;
}
`
const vertexShader = `varying vec3 v;varying vec2 tex;
void main(){tex=uv;v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`
function shader(uniforms, body, props = {}) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: `
    uniform float t,dist,level,dawn;
    varying vec3 v;varying vec2 tex;
    ${noise}
    void main(){vec3 dir=normalize(v-cameraPosition);vec3 col=vec3(0.);float alpha=1.;
    ${body}
    gl_FragColor=vec4(col,alpha);}`,
    ...props,
  })
}
const sky = `
 vec2 uv=dir.xy/max(.17,abs(dir.z));
 vec2 skyP=uv*vec2(3.,6.)+vec2(.018*t,0.);
 float c=cloud(skyP+cloud(skyP*.4)*2.);
 vec3 sun=normalize(vec3(-.49,.223,-1.));
 float s=length(dir-sun);
 if(level<.5){
   col=mix(vec3(1.52,.373,.119),vec3(.038,.071,.223),smoothstep(.031,.421,dir.y));
   col=mix(col,vec3(.048,.041,.094)+vec3(.174,.09,.058)*c,smoothstep(.36,.82,c+dir.y*.2));
   col+=vec3(1.8,.493,.107)*(.038/(s+.02)+smoothstep(.56,.59,c)*(1.-smoothstep(.589,.682,c))*exp(-s*3.));
   col+=vec3(5.,3.2,1.14)*(1.-smoothstep(.045,.048,s));
 }else if(level<1.5){
   col=mix(vec3(.339,1.036,1.873),vec3(.003,.035,.218),smoothstep(-.26,.32,dir.y));
   col+=vec3(.66,1.12,1.72)*smoothstep(.48,.78,c)*.31+vec3(.67,.87,1.38)*.031/(s+.01);
   float seam=abs(uv.x-.338-uv.y*.68+(n(uv.yy*14.)-.5)*.09+(n(uv.yy*139.)-.5)*.029);
   col=mix(vec3(.017,.008,.117),col,smoothstep(.002,.024,seam));
   col+=vec3(.05,1.71,3.)*exp(-abs(seam-.024)*86.);
 }else{
   col=vec3(.002,.004,.028)+vec3(.214,.051,.297)*pow(c,3.3)*exp(-3.*abs(uv.y+.28*uv.x));
   vec2 grid=uv*237.;
   float star=hash(floor(grid));
   col+=vec3(1.6,1.79,2.19)*smoothstep(.984,1.,star)*exp(-17.*dot(fract(grid)-.5,fract(grid)-.5));
   col+=vec3(.35,.59,1.15)*.009/(s+.003);
   vec2 earth=uv-vec2(.62,-.861);float r=length(earth);
   col+=vec3(.032,.319,1.14)*exp(-abs(r-.879)*25.);
   if(r<.879){
     vec3 norm=normalize(vec3(earth,sqrt(.879*.879-r*r)));
     vec2 p=norm.xy*8./(.41+norm.z)+vec2(t*.022,0.);
     float mass=cloud(p*1.17);
     float vapor=cloud(vec2(p.x*2.4,p.y*5.)+2.6*cloud(p*2.1));
     col=mix(vec3(.006,.057,.227),vec3(.073,.274,.223),smoothstep(.56,.67,mass));
     col=mix(col,vec3(1.09,1.33,1.63),smoothstep(.48,.737,vapor));
     col*=clamp(dot(norm,vec3(-.71,.646,.242)),.055,1.);
     col+=vec3(.04,.396,1.26)*pow(1.-norm.z,3.);
   }
   if(dawn>0.){
     // One unbroken horizon returns as the rising water ribbon unwinds.
     float h=uv.y+.092;
     float dx=uv.x-.37;
     float radius=length(vec2(dx,h-.083));
     vec3 light=vec3(2.6,1.02,.31);
     vec3 restored=mix(vec3(1.54,.626,.33),vec3(.015,.114,.32),smoothstep(0.,.43,h));
     restored=mix(restored,vec3(.031,.074,.149)+vec3(.4,.132,.048)*(1.-h),smoothstep(.43,.69,c)*smoothstep(.021,.21,h));
     restored+=light*(.065/(.028+radius)+2.*(1.-smoothstep(.051,.053,radius)));
     float ridge=cloud(vec2(uv.x*6.,4.))*.182-.034;
     if(h<ridge)restored=mix(vec3(.025,.08,.157),vec3(.646,.176,.084),.49*exp(-abs(dx)*6.));
     if(h<0.){
       vec2 sea=vec2(dx*.59,1.)/max(.004,-h);
       float wave=cloud(sea*vec2(4.,7.)+vec2(.39*t,t*1.48));
       float shine=exp(-abs(dx+.21*(wave-.49))*(7.+14.*exp(h*6.)));
       restored=mix(vec3(.004,.036,.079),vec3(.079,.292,.41),wave*wave);
       restored+=light*(shine*(.22+2.*smoothstep(.42,.72,wave))+.113*exp(h*11.));
       restored+=vec3(.177,.46,.61)*smoothstep(.635,.825,wave);
     }
     col=mix(col,restored,dawn);
   }
 }
`
const ocean = `
 vec2 p=v.zy*vec2(.057,.132)+vec2(-dist*.009,-t*.23);
 float c=cloud(p+2.7*cloud(p*.51));
 float foam=cloud(p*4.+vec2(2.3*c-1.,c));
 float white=smoothstep(.683,.899,c*.59+foam*.61+.237*smoothstep(.84,1.,tex.y));
 col=mix(vec3(.006,.051,.098),vec3(.032,.656,.76),c*c*1.62);
 col+=vec3(.117,.322,.44)*foam;
 col=mix(col,vec3(.923,1.316,1.51),white*white);
 col+=vec3(1.24,.54,.288)*pow(c,5.)*1.6;
 if(level<.5)col=mix(col,vec3(.816,.448,.305),smoothstep(52.,232.,-v.z)*.74);
 else {
    float flow=cloud(vec2(tex.x*16.-t*.678,tex.y*63.));
    col=vec3(.029,.546,1.183)*(.17+flow*flow*1.45)+white*white*.233;
    alpha=.66*smoothstep(.29,.653,flow*.647+c*.461);
 }
`
const windows = `
 // World-space courses wrap each tower and continue across the corner.
 vec3 face=abs(normalize(cross(dFdx(v),dFdy(v))));
 vec2 coord=vec2(face.x>.5?v.z-mod(dist,48.):v.x,v.y);
 vec2 cell=coord*vec2(2.53,2.37);
 vec2 pane=abs(fract(cell)-.5);
 float lights=hash(floor(cell));
 float lit=step(.62,lights)*step(pane.x,.314)*step(pane.y,.223);
 float scatter=smoothstep(19.,165.,-v.z);
 col=vec3(.021,.025,.058)+vec3(.097,.046,.036)*face.z;
 col+=vec3(.058,.082,.123)*(.36+.64*sin(floor(cell.x)*.668))*face.x;
 col+=mix(vec3(.137,.475,.774),vec3(1.59,.566,.13),lights)*lit;
 col+=vec3(.084,.045,.029)*step(.93,fract(v.y*.34));
 col=mix(col,vec3(.861,.344,.177),.74*scatter+.16*(1.-smoothstep(-8.,6.,v.y)));
`
const road = `
 vec2 p=vec2(v.x,v.z-dist);
 float x=abs(p.x),l=fract((p.y+.6)*.107);
 float wet=cloud(p*vec2(3.,.71));
 float stripe=1.-smoothstep(.008,.045,abs(x-5.831));
 float rail=1.-smoothstep(.087,.13,abs(x-3.11));
 float line=step(.987,l)+step(.982,fract(x*.43));
 float shine=pow(1.-abs(dir.y),4.);
 float reflectSun=exp(-abs(dir.x+.392+wet*.172)*10.);
 col=mix(vec3(.025,.038,.067),vec3(.067,.166,.219),wet);
 col+=shine*(vec3(1.7,.492,.196)*reflectSun+vec3(.023,.309,.473)*max(dir.x,0.))*(.41+wet);
 col*=1.-line*.41;
 col+=vec3(.48,.69,.845)*rail*(.35+wet*.58);
 col+=vec3(1.,.549,.164)*stripe*step(.361,l);
 col+=vec3(.135,.887,1.244)*step(8.48,x)*step(x,8.576);
 col*=1.-.73*exp(-dot((v.xz-player.xz)*vec2(.45,.32),(v.xz-player.xz)*vec2(.45,.32)));
 col=mix(col,vec3(.94,.41,.205),smoothstep(24.,152.,-v.z)*.77);
`
function gantry() {
  const g = group(),
    alloy = mat(0x36425a),
    lamp = mat(0xffa752, false)
  for (const s of [-1, 1]) {
    const x = 10.484 * s
    box(g, alloy, x, 7.6, 0, 0.39, 16.3, 0.46)
    box(g, alloy, x + s * 0.657, 6.6, 0, 0.24, 14.3, 0.31)
    for (let i = 0; i < 10; i++)
      box(g, alloy, x + s * 0.315, 1.43 * i + 0.15, 0, 0.148, 1.58, 0.16).rotation.z =
        (i % 2 ? 1 : -1) * 0.435
    box(g, alloy, x - s * 1.412, 12.75, 0, 4.63, 0.42, 0.396).rotation.z = -s * 0.69
    box(g, lamp, x - s * 1.761, 12.742, 0.31, 1.765, 0.223, 0.21).rotation.z = -s * 0.69
    box(g, lamp, x, 2, 0.263, 0.385, 0.74, 0.1)
  }
  for (const y of [15.229, 16.036]) box(g, alloy, 0, y, 0, 21.6, 0.178, 0.23)
  for (let i = -10; i <= 10; i++)
    box(g, alloy, i, 15.61, 0, 0.084, 1.271, 0.092).rotation.z = (i % 2 ? -1 : 1) * 0.875
  weld(g)
  return g
}
function ship() {
  const q = group()
  plate(
    q,
    red,
    1,
    [
      [-10, 1],
      [-9, -0.86],
      [7, -0.86],
      [10, 1.15],
    ],
    0.17,
    2,
  )
  plate(
    q,
    black,
    1.087,
    [
      [-9, -0.025],
      [-10, 1.312],
      [10, 1.873],
      [9, 0.113],
    ],
    0.124,
    2.214,
  )
  for (let i = -3; i <= 3; i++)
    box(q, i % 2 ? 0x74333d : 0x495873, i * 1.767 + 1, 1.63, 0, 1.684, 1.381, 1.981)
  box(q, 0xf1e0cc, -6.991, 2.41, 0, 2.32, 3.12, 1.874)
  box(q, 0x273956, -6.991, 3.49, 0, 2.727, 0.47, 2.296)
  for (let i = -4; i <= 4; i++) box(q, mat(0xffd781, false), -7 + i * 0.255, 3.488, 1.199, 0.168, 0.21, 0.1)
  box(q, steel, -7, 4.837, 0, 0.115, 2.624, 0.115)
  weld(q)
  return q
}
function evacuationTrain() {
  const train = group()
  const shell = mat(0xcad6ef),
    stripe = mat(0xc82136),
    windows = mat(0xffcd89, false)
  for (let j = 0; j < 6; j++) {
    const z = -j * 9
    box(train, shell, 0, 0, z, 2.78, 2.59, 8.78, 0.24)
    box(train, steel, 0, -1.43, z, 2.24, 0.43, 8.55)
    box(train, black, 0, 0.39, z, 2.81, 0.93, 8.71)
    box(train, stripe, 0, -0.36, z, 2.805, 0.217, 8.721)
    for (let i = -3; i <= 3; i++) box(train, windows, 1.417, 0.41, z + i * 1.17, 0.029, 0.574, 0.82)
  }
  for (const x of [-0.86, 0.86]) box(train, mat(0xff1f23, false), x, -0.51, 4.419, 0.45, 0.151, 0.116)
  weld(train)
  return train
}
function banks(parent, U) {
  const m = shader(
    U,
    `
   vec2 p=(tex-.5)*2.;
   float shape=1.-length(p);
   vec2 off=v.xy*.033+t*.009;
   float c=cloud(4.*p+off+cloud(p+off));
   alpha=smoothstep(.049,.29,shape+c*.517-.368)*smoothstep(0.,25.,-v.z);
   col=mix(vec3(.043,.118,.32),vec3(1.03,1.31,1.54),smoothstep(-.32,1.14,p.y+c*.749));
   col+=vec3(.224)*smoothstep(.421,.93,p.y);
  `,
    { transparent: true, depthWrite: false },
  )
  const g = new T.PlaneGeometry()
  return Array.from({ length: 54 }, (_, i) => {
    const o = mesh(parent, g, m)
    o.scale.set(25 + ((i * 41) % 39), 16 + ((i * 43) % 22), 1)
    return o
  })
}
export function environment(scene) {
  const U = {
    t: { value: 0 },
    level: { value: 0 },
    dawn: { value: 0 },
    dist: { value: 0 },
    player: { value: V() },
  }
  const dome = mesh(
    scene,
    new T.SphereGeometry(310, 40, 32),
    shader(U, sky, { side: T.BackSide, depthWrite: false }),
  )
  dome.renderOrder = -5
  const [ground, skyway, orbit] = [0, 1, 2].map(() => group(scene))
  const deck = mesh(
    ground,
    new T.PlaneGeometry(20.4, 208),
    shader(U, road, { vertexShader, defines: { SURFACE: 1 } }),
    0,
    0,
    -85,
  )
  deck.material.fragmentShader = 'uniform vec3 player;\n' + deck.material.fragmentShader
  deck.rotation.x = -PI / 2
  const wall = new T.PlaneGeometry(220, 64, 120, 36)
  const pos = wall.attributes.position
  for (let i = 0; i < pos.count; i++)
    pos.setZ(
      i,
      1.86 * Math.sin(pos.getX(i) * 0.095 + pos.getY(i) * 0.17) + 1.135 * Math.cos(pos.getY(i) * 0.257),
    )
  const water = mesh(ground, wall, shader(U, ocean), 32, 19, -81)
  water.rotation.y = -PI / 2
  water.rotation.x = -0.058
  water.rotation.z = -0.098
  const tanker = ship()
  ground.add(tanker)
  tanker.rotation.set(-0.159, -0.204, 0.673, 'YXZ')
  const bay = mesh(ground, new T.PlaneGeometry(280, 260), shader(U, ocean), 0, -6, -105)
  bay.rotation.x = -PI / 2
  const skyline = group(ground)
  const towers = group(),
    facade = shader(U, windows)
  for (let i = 0; i < 24; i++) {
    const h = 9 + ((i * 37) % 22),
      x = -23 - ((i * 13) % 36),
      z = -i * 2
    box(towers, facade, x, h * 0.5 - 7, z, 3.921, h, 4.65)
    box(towers, facade, x, h - 6, z, 3.024, 2.285, 3.78)
    if (i % 3 === 0) {
      box(towers, steel, x, h - 4, z, 0.147, 3.4, 0.167)
      box(towers, mat(0xff4814, false), x, h - 2.213, z, 0.165, 0.24, 0.165)
    }
  }
  weld(towers)
  for (let i = 0; i < 5; i++) {
    const row = towers.clone()
    row.position.z = -48 * i
    skyline.add(row)
  }
  const train = evacuationTrain()
  ground.add(train)
  const sides = group(ground)
  box(sides, steel, -14.03, -1.18, -88, 4, 0.83, 212)
  for (const x of [-14.91, -13.15]) box(sides, black, x, -0.643, -88, 0.116, 0.28, 211)
  for (const s of [-1, 1]) {
    box(sides, steel, s * 9.837, 0.51, -88, 0.414, 1.035, 219)
    box(sides, mat(0xffa83d, false), s * 9.837, 1.071, -88, 0.436, 0.062, 219)
    for (const y of [8, 10, 11]) box(sides, black, s * 9.834, y, -88, 0.061, 0.068, 218)
  }
  weld(sides)
  const beam = gantry(),
    poles = Array.from({ length: 10 }, () => {
      const o = beam.clone()
      ground.add(o)
      return o
    })
  const clouds = banks(skyway, U)
  const undertow = group(skyway)
  const current = shader(
    U,
    `
    vec2 flow=vec2(tex.x*9.-t*.78,tex.y*24.);
    float wave=cloud(flow+cloud(flow*1.217));
    float foam=smoothstep(.531,.687,wave);
    col=mix(vec3(.009,.112,.291),vec3(.114,.731,1.469),wave*wave*1.87)+.773*foam;
    alpha=smoothstep(.21,.57,wave)*smoothstep(0.,.22,tex.x);
  `,
    { transparent: true, depthWrite: false },
  )
  for (const s of [-1, 1]) {
    const tow = new T.CatmullRomCurve3([
      V(8 * s, 1, -5),
      V(24 * s, 7, -14),
      V(44 * s, 18, -29),
      V(68 * s, 23, -54),
      V(112 * s, 29, -88),
    ])
    mesh(undertow, new T.TubeGeometry(tow, 48, 6.7, 19, false), current)
  }
  const belt = new T.CatmullRomCurve3([
    V(-126, 95, -132),
    V(-91, 28, -114),
    V(-69, 24, -138),
    V(31, 47, -173),
    V(172, 117, -147),
  ])
  const ribbon = mesh(
    orbit,
    new T.TubeGeometry(belt, 116, 9, 24, false),
    shader(U, ocean, { transparent: true, depthWrite: false, side: T.DoubleSide }),
  )
  const fragments = group(orbit)
  for (let i = 0; i < 74; i++) {
    const a = i * 2.392
    const o = mesh(
      fragments,
      new T.OctahedronGeometry(0.245 + (i % 7) * 0.219),
      i % 4 ? steel : mat(0x4fcdff, false),
      Math.sin(a) * 54,
      Math.cos(a) * 41,
      -((i * 41) % 116),
    )
    o.rotation.set(i, 0.41 * i, 1)
    o.scale.y = 2.458
  }
  weld(fragments)
  const rainGeo = new T.BufferGeometry(),
    coords = []
  for (let i = 0; i < 2050; i++) {
    const x = Math.random() * 55 - 27,
      y = Math.random() * 36 - 18,
      z = Math.random() * -26 + 7
    coords.push(x, y, z, x - 0.056, y - 0.43, z)
  }
  rainGeo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: 0xf3fdff, transparent: true, opacity: 0.74 }),
  )
  scene.add(rain)
  return (k, time, distance, camera, player, dawn, rise, ending, carrier) => {
    U.level.value = k
    U.dist.value = distance
    U.t.value = time
    U.dawn.value = dawn
    U.player.value.copy(player)
    ground.visible = k === 0
    skyway.visible = k === 1
    orbit.visible = k === 2 && dawn < 1
    dome.position.copy(camera.position)
    if (!k) {
      poles.forEach((o, i) => (o.position.z = 17 - ((i * 20 - distance + 2e5) % 200)))
      tanker.position.set(23.41, 11.58 + Math.sin(time * 0.3) * 1.634, -38 + Math.sin(distance * 0.012) * 8)
      skyline.position.z = distance % 48
      train.position.set(-14.03, 1.12, -15 - 12 * Math.sin(0.137 * time) - rise)
      ground.position.y = -rise
    } else if (k === 1) {
      clouds.forEach((o, i) => {
        const outer = i % 3
        o.position.set(
          outer ? (outer === 1 ? -1 : 1) * (49 + ((i * 67) % 40)) : Math.sin(i * 7.34) * 58,
          outer ? -18 + ((i * 37) % 27) : -28 - (i % 11),
          7 - ((i * 37 - distance * 0.65 + 216000) % 180),
        )
      })
      skyway.position.y = -rise
      undertow.visible = !!carrier?.visible
      if (undertow.visible) {
        undertow.position.copy(carrier.position)
        undertow.scale.copy(carrier.scale)
      }
    } else {
      ribbon.rotation.z = Math.sin(time * 0.116) * 0.131 - dawn * 1.54
      fragments.rotation.z = time * 0.034
      orbit.scale.setScalar(1 + dawn * 2.6)
    }
    rain.visible = !!ending && dawn > 0.21
    rain.position.y = 9 - ((time * 15) % 18)
  }
}
