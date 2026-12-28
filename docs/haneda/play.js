'use strict';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const spots=[
 ['出発ロビー',0,1.8,12],['江戸小路',-31,1.8,8],['はねだ日本橋',31,3.6,9],
 ['展望デッキ',0,1.8,-19],['管制塔',0,45,-158],['第1ターミナル',-80,18,-164],
 ['第2ターミナル',80,18,-164],['東京湾',0,32,-318]
];
let x=0,z=24,y=1.7,yaw=0,pitch=-.04,flying=false,evening=false,t=0,toastTimer;
let stamps=new Set();
try{stamps=new Set(JSON.parse(localStorage.hanedaStamps||'[]'))}catch{}
const rings=spots.map(([name,a,b,c],i)=>{
 const ring=new T.Mesh(new T.TorusGeometry(i<4?.68:4,i<4?.065:.32,8,48),new T.MeshBasicMaterial({color:gold}));
 scene.add(ring);ring.position.set(a,b,c);
 const btn=document.createElement('button');
 btn.onclick=()=>{
  $('menu').close();x=a;z=c+(i<4?5:18);yaw=0;pitch=i<4?-.06:-.24;
  setFlight(i>=4);y=flying?b+4:1.7+bridge(x,z);
 };
 $('spots').append(btn);
 return {ring,btn,name};
});
function refresh(){
 $('guide').textContent='案内  '+stamps.size+' / '+spots.length;
 rings.forEach(({ring,btn,name},i)=>{
  ring.visible=!stamps.has(i);btn.textContent=(ring.visible?'○ ':'✓ ')+name;
  btn.style.color=ring.visible?'white':'#ffd057';
 });
}
refresh();
function toast(str){
 $('toast').hidden=false;$('toast').textContent=str;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('toast').hidden=true,2300);
}
const bird=new T.Group(),wings=[];
scene.add(camera);camera.add(bird);bird.position.set(0,-.48,-2.6);
oval(white,0,0,0,.14,.14,.42,bird);
oval(white,0,.1,-.3,.13,.13,.15,bird);
oval(gold,0,.08,-.47,.055,.045,.13,bird);
for(const side of [-1,1]){
 const wing=new T.Group();bird.add(wing);wings.push([wing,side]);
 box(0xe1ebf4,.38*side,0,0,.78,.065,.29,wing,side*.23);
 box(white,.86*side,-.02,.02,.48,.05,.21,wing,-side*.45,-side*.12);
 for(let i=0;i<3;i++)box(navy,(1.12-i*.04)*side,-.05,.11+i*.073,.29,.048,.07,wing,-side*(.45+i*.16));
 box(white,.08*side,0,.39,.15,.05,.32,bird,-side*.26);
}
function setFlight(value){
 flying=value;bird.visible=value;$('height').hidden=$('alt').hidden=!value;
 $('mode').textContent=value?'歩く':'鳥になる';
 if(value)y=Math.max(3.8,y+1);
 else{
  if(Math.abs(x)>45||z< -22||z>32||y>9||blocked(x,z,1.7)){x=0;z=-15;yaw=0}
  y=1.7+bridge(x,z);pitch=-.04;
 }
}
function toggle(){
 setFlight(!flying);$('hint').hidden=true;
 toast(flying?'展望デッキから空へ！　▲ で上昇':'徒歩モード');
}
$('mode').onclick=toggle;
$('guide').onclick=()=>$('menu').showModal();
$('close').onclick=()=>$('menu').close();
$('day').onclick=()=>{
 evening=!evening;$('day').textContent=evening?'昼に':'夕方に';
 scene.background.set(evening?0xffae87:0x81cffa);scene.fog.color.set(evening?0xffc193:0xc4e7fa);
 sky.color.set(evening?0xb4a2e7:0xfffaff);sky.intensity=evening?1.15:1.65;
 sun.color.set(evening?0xff934c:0xfff4df);sun.position.y=evening?36:130;
};
const keys=new Set();
let sx=0,sz=0,look,stickId;
onkeydown=e=>{
 if($('menu').open)return;
 if(e.code==='KeyF'&&!e.repeat)toggle();
 keys.add(e.code);
};
onkeyup=e=>keys.delete(e.code);
const pad=$('pad'),view=renderer.domElement;
function reset(){keys.clear();look=null;stickId=null;sx=sz=0;$('stick').style.transform=''}
onblur=reset;$('menu').onclose=reset;
pad.onpointerdown=e=>{stickId=e.pointerId;pad.setPointerCapture(stickId);pad.onpointermove(e)};
pad.onpointermove=e=>{
 if(e.pointerId!==stickId)return;
 const r=pad.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2;
 const d=Math.max(38,Math.hypot(a,b));sx=a/d;sz=-b/d;
 $('stick').style.transform='translate('+sx*36+'px,'+(-sz*36)+'px)';
};
pad.onlostpointercapture=()=>{sx=sz=0;stickId=null;$('stick').style.transform=''};
view.onpointerdown=e=>{look=e;view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{
 if(look?.pointerId!==e.pointerId)return;
 yaw-=(e.clientX-look.clientX)*.005;pitch=clamp(pitch-(e.clientY-look.clientY)*.004,-1.28,1.2);look=e;
};
view.onlostpointercapture=()=>look=null;
for(const id of ['up','down']){
 $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);keys.add(id)};
 $(id).onlostpointercapture=()=>keys.delete(id);
}
const held=(...codes)=>Number(codes.some(c=>keys.has(c)));
function blocked(a,c,h){
 if(!flying&&(Math.abs(a)>45.5||c>32||c< -22.55))return true;
 if(Math.abs(a)<46.5&&c> -13.5&&c<34){
  if(h>=8.8&&h<11.6)return true;
  if(h<9&&(Math.abs(a)>45.5||c>32))return true;
 }
 return walls.some(([u,v,w,d,top])=>Math.abs(a-u)<w&&Math.abs(c-v)<d&&h<top+.6);
}
function minHeight(a,c){
 if(Math.abs(a)<47&&c>=-14&&c<=35&&y>=11.6)return 12;
 if(Math.abs(c+158)<10&&Math.abs(a)<10)return 43;
 if(Math.abs(c+164)<20&&Math.abs(Math.abs(a)-80)<62)return 10;
 if(c< -27&&c> -61&&Math.abs(a)<103)return 5;
 return 2+bridge(a,c);
}
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 if(!$('menu').open){
  yaw+=dt*1.9*(held('ArrowLeft')-held('ArrowRight'));
  let f=sz+held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),r=sx+held('KeyD')-held('KeyA');
  const step=dt*(flying?Math.min(36,9+y*1.5):6)/Math.max(1,Math.hypot(f,r));
  const a=clamp(x+step*(r*Math.cos(yaw)-f*Math.sin(yaw)),-370,370);
  const c=clamp(z-step*(f*Math.cos(yaw)+r*Math.sin(yaw)),-370,185);
  if(!blocked(a,z,y))x=a;
  if(!blocked(x,c,y))z=c;
  if(flying){
   const h=clamp(y+dt*16*(held('Space','up')-held('ShiftLeft','ShiftRight','down')),minHeight(x,z),125);
   if(!blocked(x,z,h))y=h;
   $('height').textContent=Math.round(y)+' m';
  }else y=1.7+bridge(x,z);
 }
 bird.scale.setScalar(Math.min(1,camera.aspect*.94));
 camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
 for(const [wing,s] of wings)wing.rotation.z=s*(.14+Math.sin(t*5)*.24);
 const progress=(t*23+170)%660;
 jet.position.set(progress-330,Math.max(-2,(progress-320)*.29-2),-88);
 jet.rotation.z=clamp((progress-300)/80,0,.25);
 let nearest='東京湾',dist=Infinity;
 rings.forEach(({ring,name},i)=>{
  const [_,a,b,c]=spots[i],d=Math.hypot(x-a,z-c);
  if(d<dist){nearest=name;dist=d}
  ring.rotation.y=yaw;ring.position.y=b+Math.sin(t*2)*.12;
  if(ring.visible&&d<(i<4?2.4:9)&&Math.abs(y-b)<(i<4?3:10)){
   stamps.add(i);try{localStorage.hanedaStamps=JSON.stringify([...stamps])}catch{}
   refresh();toast(stamps.size===spots.length?'全8か所を制覇！':name+'　✓  '+stamps.size+' / 8');
  }
 });
 $('area').textContent=dist<42?nearest:Math.abs(x)>309||z< -273||z>90?'東京湾':'羽田空港';
 renderer.render(scene,camera);
}
$('hint').textContent=matchMedia('(pointer:coarse)').matches?'左で移動・画面をなぞって見回す':'WASD で移動　ドラッグで見回す　F で変身';
setTimeout(()=>$('hint').hidden=true,6800);
setFlight(false);requestAnimationFrame(frame);
$('panorama').onclick=()=>{
 $('menu').close();setFlight(true);x=-70;y=85;z=65;yaw=-.42;pitch=-.55;
 $('hint').hidden=true;
};
