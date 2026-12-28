'use strict';
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.05,1600);
const renderer=new T.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 renderer.setSize(innerWidth,innerHeight);
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?82:65;camera.updateProjectionMatrix();
}
resize();onresize=resize;
scene.background=new T.Color(0x81cffa);
scene.fog=new T.FogExp2(0xc4e7fa,.0027);
const sky=new T.HemisphereLight(0xfffaff,0xc8d4ef,1.65),sun=new T.DirectionalLight(0xfff4df,1.65);
sun.position.set(-90,130,50);scene.add(sky,sun);
const navy=0x143451,white=0xf8fbff,red=0xf14d38,steel=0x638698,wood=0xae6342,gold=0xffc039;
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,9),dummy=new T.Object3D(), batches=new Map(),walls=[];
function shape(geo,c,x,y,z,w,h,d,group=scene,ry=0,rz=0){
 if(group!==scene){
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(0,ry,rz);group.add(m);return m;
 }
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz);dummy.updateMatrix();
 if(!batches.has(geo))batches.set(geo,[]);
 batches.get(geo).push([dummy.matrix.clone(),new T.Color(c)]);
}
const box=(...args)=>shape(cube,...args),oval=(...args)=>shape(ball,...args);
function solid(c,x,y,z,w,h,d){
 box(c,x,y,z,w,h,d);walls.push([x,z,w/2+.35,d/2+.35,y+h/2]);
}
function sign(str,x,y,z,w,h,bg='#102c46',fg='white',angle=0){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.round(1024*h/w);
 const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,canvas.height);
 ctx.fillStyle=fg;ctx.font='bold '+canvas.height*.57+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(str,512,canvas.height*.51,955);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
 m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);
}
// Tokyo Bay, reclaimed land and runways
box(0x319ec2,0,-6.2,0,2400,1,2400);
for(let i=0;i<1200;i++)box(0x80cde1,(i*149%1301)-650,-5.68,(i*313%1297)-650,2+i%13,.03,.55);
box(0x91b875,0,-5.6,-93,580,1,355);
box(0xa6b6bc,0,-5.35,-95,410,.6,288);
for(const [x,z,a] of [[0,-88,0],[0,-244,0],[-244,-90,1.24],[275,-209,1.24]]){
 const strip=(c,u,v,y,w,d)=>box(c,x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,.08,d,scene,a);
 strip(0x829a80,0,0,-5,368,48);strip(0x435365,0,0,-4.9,350,24);
 for(let j=-16;j<=16;j++){
  strip(white,j*10,0,-4.8,5,.55);
  for(const side of [-1,1])strip(white,j*10,side*11,-4.8,10,.22);
 }
 for(const side of [-1,1])for(let k=-4;k<=4;k++)strip(white,side*156,k*2,-4.8,13,1);
}
for(let i=-8;i<=8;i++)box(gold,i*23,-4.99,-43,.2,.05,34);
for(let i=0;i<92;i++){
 const h=6+(i*17%57);
 box(0x7396ad,-530+i*12,h/2-6,-420-i%5*11,10+i%8,h,20);
}
for(let i=0;i<35;i++)for(let j=0;j<4;j++)oval(white,(i*193%980)-490+j*12,92+i%6*13+j%2*4,(i*311%940)-470,18,5+j%3*2,12);
function plane(x,z,color,airborne=false){
 const g=new T.Group();scene.add(g);g.position.set(x,-2,z);
 oval(white,0,0,0,15,2,2,g);oval(navy,12.6,.64,0,1.68,.54,1.19,g);
 box(color,-12,2,0,3,5,.35,g,0,.36);
 for(const s of [-1,1]){
  box(0xe0e8ec,-2,0,s*6,3.6,.36,16,g,-s*.38);
  box(color,-5,.5,s*13,.95,1,.26,g);
  box(white,-11,.5,s*3,2,.23,7,g,-s*.36);
  oval(color,1,-1,s*5,2.1,1,1,g);oval(navy,2.45,-1,s*5,.65,.79,.79,g);
  for(let k=-9;k<=9;k++)oval(navy,k,.51,s*1.94*Math.sqrt(1-k*k/225),.19,.24,.11,g);
  if(!airborne)for(const k of [-3,9])box(navy,k,-2,s*.8,.76,2,.52,g);
 }
 if(!airborne){for(const m of g.children){m.position.add(g.position);m.updateMatrix();if(!batches.has(m.geometry))batches.set(m.geometry,[]);batches.get(m.geometry).push([m.matrix.clone(),m.material.color])}scene.remove(g)}
 return g;
}
for(const x of [-80,-37,0,43,85]){
 plane(x,-44,x%2?red:0x1466c4);
 oval(0x899da8,x,-4.98,-44,15,.03,3);
}
const jet=plane(0,-88,red,true);
for(const [x,label] of [[-80,'T1'],[80,'T2']]){
 box(white,x,1,-164,117,12,32);box(steel,x,3,-147,115,6,2);
 box(navy,x,7,-164,121,1,34);sign(label,x,9,-146,11,5);
 for(let i=-2;i<=2;i++){
  box(steel,x+i*22,0,-141,4,5,13);
  box(white,x+i*22,0,-133,6,4,4);
 }
}
box(white,0,15,-158,7,40,7);
for(const [y,w,c] of [[31,12,white],[34,15,navy],[36,16,white],[39,1,red]])box(c,0,y,-158,w,3,w);
sign('HND',0,25,-154.4,6,3);
// T3 concourse, check-in islands and observation terrace
box(steel,0,-2.6,5,92,5,56);box(0xe4edf0,0,-.1,10,92,.2,46);
box(0xc69066,0,-.1,-18,92,.2,10);
for(let x=-44;x<=44;x+=2)box(0xc7d8e1,x,.003,10,.03,.006,46);
for(let z=-12;z<=32;z+=2)box(0xc7d8e1,0,.004,z,92,.006,.03);
for(let x=-46;x<=46;x+=2)box(navy,x,.55,-23,.07,1.1,.07);
box(steel,0,1.12,-23,92,.08,.08);
box(white,0,5,33,92,10,1);
for(let x=-45;x<=45;x+=10){
 for(const z of [-12,5,31])solid(white,x,5,z,.6,10,.6);
 box(steel,x,9.75,10,.4,.45,48);
 box(white,x,10.3,10,8,.6,48);
 for(let z=-10;z<32;z+=6)box(0xffecab,x,9.48,z,.48,.1,4);
}
for(let z=-13;z<34;z+=5)box(steel,0,9.2,z,92,.36,.25);
for(const s of [-1,1]){
 box(0x94bbd0,s*46,5,10,.2,10,46);
 for(let x=8;x<21;x+=3){
  solid(0xe3e5e6,s*x,.6,14,2.9,1.2,2);
  box(navy,s*x,1.2,14,3,.15,2.1);box(navy,s*x,1.55,14,.8,.6,.15);
  sign((s<0?'A':'B')+String((x-5)/3)+'   CHECK IN',s*x,3,14,2.8,.91,'#105798');
  box(steel,s*x,6.25,14,.055,5.6,.055);
 }
 for(let i=0;i<3;i++)for(let j=0;j<6;j++){
  const x=s*(9+j*1.32),z=-7+i*3;
  solid(0x245883,x,.53,z,1.22,.22,1);box(navy,x,.96,z+.44,1.22,.85,.15);
  box(steel,x,.24,z,.18,.48,.62);
 }
 for(const x of [5,22,37]){
  solid(white,s*x,.46,21,1.4,.92,1.4);
  box(wood,s*x,1.65,21,.2,2,.2);
  for(let k=-1;k<2;k++)oval(0x399269,s*x+k*.35,2.7-k*k*.4,21,.76,.96,.76);
 }
}
sign('← 江戸小路   EDO',-10,4.8,8,8,1.35);
sign('↑  展望デッキ   Observation Deck',0,4.8,8,9.6,1.35,'#ffcd45','#132940');
sign('はねだ日本橋  →',10,4.8,8,8,1.35);
sign('羽田空港   TOKYO HANEDA    T3',0,8,-13.3,25,2.4,'#10315a','white',Math.PI);
sign('第3ターミナル    HANEDA   T3',0,5,32.4,23,3,'#10315a','white',Math.PI);
// Edo shopfronts
for(let i=0;i<5;i++){
 const x=-41+i*5;
 solid(wood,x,2,2,4.96,4,5);box(navy,x,4.1,2,5,.32,6.6);
 for(let j=-2;j<=2;j++){
  box(0xffdf98,x+j*.93,1.65,4.55,.82,2.8,.1);
  box(i%2?red:navy,x+j*.93,2.7,4.7,.88,1,.07);
 }
 sign(['寿 司','甘 味','天ぷら','茶 屋','そ ば'][i],x,3.62,4.6,3.4,.86,'#492d24','#ffe8b4');
 oval(red,x+2,2.2,5.2,.36,.56,.36);
}
sign('江 戸 小 路',-31,5.6,5,9,1.7,'#822f21','#fff1ca');
function bridge(x,z){return Math.abs(x-31)<=3.5&&Math.abs(z-9)<10?1.8*Math.cos((z-9)*Math.PI/20):0}
for(let i=0;i<40;i++){
 const z=-.75+i*.5,y=bridge(31,z);
 box(0xd99c5a,31,y-.13,z,7,.26,.5);
 for(const x of [27.6,34.4]){
  box(wood,x,y+.95,z,.18,.15,.55);
  if(i%2===0)solid(wood,x,(y+1)/2,z,.21,y+1,.21);
 }
}
sign('はねだ日本橋',31,5.3,1,9,1.6,'#69381f');
for(const [geo,items] of batches){
 const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length);
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
 scene.add(mesh);
}
