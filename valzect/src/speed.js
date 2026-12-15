import * as T from 'three'
import { mesh } from './model.js'
// One transparent draw for peripheral streaks and cloud condensation.
// They never cover the central aiming zone. Visibility is driven by the game clock.
export function slipstream(scene) {
  const uniforms = {
    strength: { value: 0 },
    phase: { value: 0 },
    fogBank: { value: 0 },
    orbit: { value: 0 },
  }
  const o = mesh(
    scene,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 pos;
   void main(){pos=position.xy;gl_Position=vec4(pos,0.,1.);}`,
      fragmentShader: `
   uniform float phase,strength,fogBank,orbit;
   varying vec2 pos;
   void main(){
     vec2 p=pos-vec2(0.,.12);
     float r=length(p);
     float a=atan(p.y,p.x)*48.;
     float id=floor(a);
     float h=fract(sin(id*43.72)*4634.);
     float t=fract(phase*(1.+h)+h*3.);
     float width=abs(fract(a)-.5);
     float arc=1.-smoothstep(.005,.02+.055*h,width);
     float radius=abs(r-(.24+t*1.44));
     float dash=1.-smoothstep(.0,.045+strength*.29,radius);
     float edge=smoothstep(.41,.95,r);
     float vapor=fogBank*edge*(.22+.08*sin(a*.23+phase));
     float alpha=edge*arc*dash*(strength*.76+orbit*.56)+vapor;
     gl_FragColor=vec4(mix(vec3(.98,.98,.9),vec3(.55,.85,1.),orbit),alpha);
   }`,
    }),
  )
  o.frustumCulled = false
  o.renderOrder = 100
  return (speed, t, cloud, stars) => {
    o.visible = speed > 0.035 || cloud > 0 || stars
    uniforms.strength.value = speed
    uniforms.phase.value = t * 1.1
    uniforms.fogBank.value = cloud
    uniforms.orbit.value = stars ? 1 : 0
  }
}
