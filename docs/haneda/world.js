'use strict';
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.12,15500);
const renderer=new T.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 renderer.setSize(innerWidth,innerHeight);
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?82:65;camera.updateProjectionMatrix();
}
resize();onresize=resize;
scene.background=new T.Color(0x81cffa);
scene.fog=new T.FogExp2(0xc4e7fa,.00015);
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
 m.position.set(x,y,z);m.rotation.y=angle;interior.add(m);
}
function plane(x,z,color,airborne=false,angle=0){
 const g=new T.Group();scene.add(g);g.position.set(x,3.2,z);g.rotation.y=angle;g.updateMatrix();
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
 if(!airborne){for(const m of g.children){m.updateMatrix();m.matrix.premultiply(g.matrix);if(!batches.has(m.geometry))batches.set(m.geometry,[]);batches.get(m.geometry).push([m.matrix.clone(),m.material.color])}scene.remove(g)}
 return g;
}
const interior=new T.Group(),outside=new T.Group(),photos=new T.Group();
scene.add(interior,outside,photos);
function mesh(poly,y,h,color,parent=outside){
 const s=new T.Shape(poly.map(([u,v])=>new T.Vector2(u,-v)));
 const geo=h?new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}):new T.ShapeGeometry(s);
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
 m.rotation.x=-Math.PI/2;m.position.y=y;parent.add(m);
}
function line(a,b,h,w,c,d=.1){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 box(c,(a[0]+b[0])/2,h,(a[1]+b[1])/2,Math.hypot(dx,dz)+.05,d,w,scene,-Math.atan2(dz,dx));
}
function eachEdge(path,fn){for(let j=1;j<path.length;j++)fn(path[j-1],path[j],j)}
function flush(group){
 for(const [geo,items] of batches){
  const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length);
  items.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)});group.add(m);
 }
 batches.clear();
}
box(0x398aa8,500,-8,-1600,30000,1,30000);
mesh(airport.land,-2,0,0x90a98d);
for(const p of airport.taxi)eachEdge(p,(a,b)=>{
 line(a,b,-1.1,23,0x8b9498);line(a,b,.09,.32,gold);
});
for(const path of airport.bridges)eachEdge(path,(a,b)=>line(a,b,6,3.6,0xacbbbf,3.5));
for(const [name,ref,a,b] of airport.runways){
 const l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
 const at=(u,v)=>[a[0]+dx*u-dz*v,a[1]+dz*u+dx*v];
 line(a,b,.21,60,0x505961);
 for(let u=100;u<l-100;u+=60)line(at(u,0),at(u+30,0),.32,1,white);
 for(const side of [-1,1]){
  line(at(0,29*side),at(l,29*side),.32,.8,white);
  for(let k=-7;k<=7;k++)if(k)line(at(side<0?5:l-5,k*3.5),at(side<0?35:l-35,k*3.5),.33,2,white);
 }
}
for(const [h,p] of airport.buildings)mesh(p,0,h,0xb1c2ce);
airport.terminals.forEach((p,i)=>{
 const h=[24,29,19][i];
 mesh(p,0,h-5,0xc7d5df);mesh(p,h-5,4,0x345877);mesh(p,h-1,1,0xeef3f6);
});
mesh(airport.tower,0,109,white);
for(const [h,r,c] of [[108,11,white],[113,14,navy],[119,15,white],[125,1,red],[134,.45,white]]){
 shape(new T.CylinderGeometry(1,.88,1,12),c,33.08,h,-1539.66,r,h>=125?11:6,r);
}
airport.stands.forEach(([[u,v],angle],i)=>plane(u,v,[red,0x235fd0,0x079cad][i%3],false,angle));
const jet=plane(0,0,red,true);
flush(outside);
// Project every GSI tile corner into the same local frame as the OSM vectors.
const loader=new T.TextureLoader(),loaded=new Set();
function tile([level,i,j,corners]){
 const key=[level,i,j].join('/');
 if(loaded.has(key))return;
 loaded.add(key);
 loader.load('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/'+key+'.jpg',map=>{
  map.colorSpace=T.SRGBColorSpace;
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(corners.flatMap(([u,v])=>[u,level===14?-.55:0,v]),3));
  geom.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
  geom.setIndex([0,2,1,0,3,2]);
  const m=new T.Mesh(geom,new T.MeshBasicMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:level===16?-1:0}));
  photos.add(m);
 },undefined,()=>{console.warn("Photo unavailable",key)});
}
let nextTile=0;
function streamTiles(x,z,t){
 if(t<nextTile||!photos.visible)return;
 nextTile=t+.18;
 const near=airport.tiles.filter(([l,i,j,p])=>!loaded.has([l,i,j].join('/'))&&(l===14||Math.hypot(p[0][0]-x,p[0][1]-z)<1150));
 near.sort((a,b)=>a[0]-b[0]||Math.hypot(a[3][0][0]-x,a[3][0][1]-z)-Math.hypot(b[3][0][0]-x,b[3][0][1]-z)).slice(0,5).forEach(tile);
}
// T3 public areas. The upper two levels use separate geometry so the
// departure hall remains a continuous atrium below the shopping floor.
const [lobby,edo,deck]=airport.floors;
const bridgePath=[[-95,-33],[-82,-33],[-82,-9],[-61,-9],[-61,1],[-95,1],[-95,-33]];
const hall5=[[-109,-51],[108,-51],[108,-34],[-109,-34],[-109,-51]];
const floors=[[lobby],[edo,bridgePath,[[-95,-36],[-82,-36],[-82,-30],[-95,-30],[-95,-36]]],[deck,hall5,[[-7.6,-56],[-2.4,-56],[-2.4,-49],[-7.6,-49],[-7.6,-56]],[[-95,-38],[-82,-38],[-82,1],[-95,1],[-95,-38]]]];
const levels=[10,15,20];
const groups=levels.map(()=>new T.Group());
function addLevel(i){
 const group=groups[i];scene.add(group);group.position.y=levels[i];
 for(const p of floors[i])mesh(p,-.23,.22,[0xe1ebf0,0xcf9263,0xccac86][i],group);
}
levels.forEach((_,i)=>addLevel(i));
function wall(path,h,col,skip=()=>false){
 eachEdge(path,(a,b,j)=>{if(!skip(j))line(a,b,h/2,.2,col,h)});
}
wall(lobby,8,0xacbccd,j=>j===5);
for(let u=-35;u<74;u+=8){
 box(white,u,5,55,.52,10,.52);
 box(steel,u,10,20,.55,.42,78);
 box(white,u,10.4,20,6.4,.36,78);
 for(let v=-13;v<59;v+=7)box(0xfff1b4,u,9.73,v,.48,.1,4);
}
for(let v=-16;v<58;v+=4)box(steel,16,9.5,v,114,.23,.23);
for(let v=-16;v<59;v+=2)box(0xc7d5df,16,.002,v,114,.01,.022);
airport.counters.forEach((p,i)=>{
 const label=['A','B · C','D · E','F · G','H · I','J · K','L'][i];
 mesh(p,0,1.05,0xd1dae6,groups[0]);mesh(p,1.05,.12,navy,groups[0]);
 const u=(p[0][0]+p[1][0])/2,v=(p[0][1]+p[1][1])/2;
 sign(label,u,3.25,v,5,1.65,'#085297');
 for(const side of [-1,1]){
  box(steel,u+side*2,6.9,v,.07,6,.07);
  for(let j=0;j<7;j++){
   const a=u+side*(i===0||i===6?2.5:4.6)+j*.19;
   box(steel,a,1.5,v-2-j*3.5,.11,.8,.1);
   box(navy,a,1.9,v-2-j*3.5,1.1,.64,.1);
  }
 }
});
sign('↑  出発   Departures',9,5.6,45,8,1.6,'#ffcd45','#132940');
sign('↑  4F   江戸小路',-8.5,4,-11,9,1.6);
for(let j=0;j<18;j++)box(steel,-8.5,j*.265,-12-j*.5,4,.3,.52);
flush(groups[0]);groups[0].add(...interior.children.slice());
const shops=[];
function shop(x,z,w,d,label,face=1){
 const y=1.84;shops.push([x,z,w/2+.35,d/2+.35]);
 box(wood,x,y,z,w,3.68,d);box(navy,x,3.84,z,w+.45,.34,d+.6);
 const front=z+face*d/2;
 for(let j=-2;j<=2;j++){
  box(0xffdea0,x+j*w*.19,1.4,front,w*.17,2.6,.1);
  box(shops.length%2?red:navy,x+j*w*.19,2.32,front+face*.12,w*.18,.9,.08);
 }
 oval(red,x+w*.39,2,front+face*.4,.35,.57,.35);
 sign(label,x,3.2,front+face*.1,w*.68,.9,'#482f24','#fff4cb',face===1?0:Math.PI);
}
for(let i=0;i<6;i++)shop(3+i*9,-39,8.8,6,['そば','甘味','茶屋','天ぷら','寿司','焼肉'][i]);
for(let i=0;i<5;i++)shop(4+i*9,-25,8.8,5,['和食','菓子','おにぎり','雑貨','喫茶'][i],-1);
for(let i=0;i<4;i++)shop(-56+i*8,-19,7.8,7,'江戸');
sign('江 戸 小 路',-8,4.3,-27,10,1.65,'#902d26');
sign('← はねだ日本橋',-36,4,-11,9,1.3);
sign('↑ 展望デッキ  5F',-4.5,4,-41,8,1.35);
for(let j=0;j<18;j++)box(wood,-4.5,j*.265,-43-j*.52,4,.3,.55);
eachEdge(edo,(a,b,j)=>{if([2,3,4,5].includes(j))line(a,b,1,.15,wood,.18)});
for(const u of [-55,-39,-23,-7,9,25,41,57,73]){box(wood,u,6.8,-16,.34,.42,56);box(0xfff3d0,u,6.52,-16,.2,.1,46);box(0xffedcb,u,7.12,-16,15.7,.24,56)}
flush(groups[1]);groups[1].add(...interior.children.slice());
for(let i=0;i<=50;i++){
 const v=-i*.68,h=i*.1;
 box(0xe2ad72,-88.9,h-.15,v,8,.3,.7);
 for(const u of [-92.7,-85.1]){
  box(wood,u,h+.96,v,.18,.17,.72);
  if(i%2===0)box(wood,u,h+.5,v,.2,1,.2);
 }
}
const ramp=new T.Group();scene.add(ramp);ramp.position.y=15;flush(ramp);
eachEdge(deck,(a,b,j)=>{
 if(j>7)return;
 for(const h of [.5,1.15])line(a,b,h,.06,steel,.08);
 const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
 for(let k=0;k<=count;k++)box(steel,a[0]+(b[0]-a[0])*k/count,.62,a[1]+(b[1]-a[1])*k/count,.07,1.26,.07);
});
for(let u=-104;u<=104;u+=8){
 box(steel,u,2.5,-36,.45,5,.45);box(white,u,5,-41,8,.3,13);
}
sign('展望デッキ   Observation Deck',0,3.6,-48,15,1.35);
flush(groups[2]);groups[2].add(...interior.children.slice());
