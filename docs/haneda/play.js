'use strict';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const spots=[
 ['3F 出発ロビー',9,11.7,48],['4F 江戸小路',12,16.7,-32],['はねだ日本橋',-88.9,16.7,0],
 ['5F 展望デッキ',0,21.7,-72],['管制塔',33,173,-1540],['第1ターミナル',316,81,-1359],
 ['第2ターミナル',-93,81,-1953],['東京湾',3000,160,-4310]
];
let level=0,x=9,z=56,y=11.7,yaw=0,pitch=-.04,flying=false,evening=false,t=0,toastTimer;
const floorIds=[0,1,1,2];
let stamps=new Set();
try{stamps=new Set(JSON.parse(localStorage.hanedaStamps||'[]'))}catch{}
const rings=spots.map(([name,a,b,c],i)=>{
 const ring=new T.Mesh(new T.TorusGeometry(i<4?.68:13,i<4?.065:.7,8,48),new T.MeshBasicMaterial({color:gold}));
 scene.add(ring);ring.position.set(a,b,c);
 const btn=document.createElement('button');
 btn.onclick=()=>{
  $('menu').close();
  if(i<4)walk(floorIds[i],a,i===2?-.1:c+4);
  else fly(a,b+12,c+67,0,-.2);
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
function showScene(){
 camera.near=flying?1.1:.12;camera.updateProjectionMatrix();
 groups.forEach((g,i)=>g.visible=flying?i===2:i===level);
 outside.visible=jet.visible=photos.visible=flying||level===2;
 ramp.visible=!flying&&level>0;
 bird.visible=flying;$('height').hidden=$('alt').hidden=!flying;
 $('mode').textContent=flying?'歩く':'鳥になる';
}
function walk(i,u,v,heading=0){
 flying=false;level=i;x=u;z=v;y=levels[i]+1.7;yaw=heading;pitch=-.04;showScene();
}
function fly(u,h,v,heading,lookDown){
 flying=true;x=u;y=h;z=v;yaw=heading;pitch=lookDown;showScene();
}
function toggle(){
 $('hint').hidden=true;
 if(flying){walk(2,0,-64);toast('5F 展望デッキ')}
 else{fly(x,Math.max(40,y+8),z,yaw,-.22);toast('空へ！　▲ で上昇')}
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
function contains(poly,u,v){
 let hit=false;
 eachEdge(poly,([a,b],[c,d])=>{if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit});
 return hit;
}
function blocked(a,c){
 if(flying)return false;
 if(!floors[level].some(p=>contains(p,a,c)))return true;
 if(level===0)return airport.counters.some(p=>contains(p,a,c));
 if(level===1)return shops.some(([u,v,w,d])=>Math.abs(a-u)<w&&Math.abs(c-v)<d);
 return false;
}
function minHeight(a,c){
 let h=10;
 if(Math.hypot(a-33,c+1540)<24)return 151;
 if(airport.terminals.some(p=>contains(p,a,c)))h=36;
 for(const [height,p] of airport.buildings)if(height+4>h&&contains(p,a,c))h=height+4;
 return h;
}
const stairs=[
 [0,-8,-12,1,-8,-25,'4F 江戸小路へ'],[1,-8,-22,0,-8,-8,'3F 出発ロビーへ'],
 [1,-4,-42,2,-4,-54,'5F 展望デッキへ'],[2,-4,-52,1,-4,-37,'4F 江戸小路へ'],
 [1,-89,-32,2,-89,-39,'5F お祭り広場へ'],[2,-89,-36,1,-89,-29,'4F 日本橋へ']
];
function updateStairs(){
 const link=!flying&&stairs.find(([l,u,v])=>level===l&&Math.hypot(x-u,z-v)<6);
 $('stairs').hidden=!link;
 if(link){
  const [,,,dest,u,v,name]=link;
  $('stairs').textContent=name;$('stairs').onclick=()=>walk(dest,u,v,dest<level?Math.PI:0);
 }
}
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 if(!$('menu').open){
  yaw+=dt*1.9*(held('ArrowLeft')-held('ArrowRight'));
  let f=sz+held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),r=sx+held('KeyD')-held('KeyA');
  const step=dt*(flying?Math.min(152,24+y*.52):6)/Math.max(1,Math.hypot(f,r));
  const a=clamp(x+step*(r*Math.cos(yaw)-f*Math.sin(yaw)),-3000,4800);
  const c=clamp(z-step*(f*Math.cos(yaw)+r*Math.sin(yaw)),-5100,1700);
  if(!blocked(a,z,y))x=a;
  if(!blocked(x,c,y))z=c;
  if(flying){
   const h=clamp(y+dt*(y<90?32:105)*(held('Space','up')-held('ShiftLeft','ShiftRight','down')),minHeight(x,z),1800);
   if(!blocked(x,z,h))y=h;
   $('height').textContent=Math.round(y)+' m';
  }else y=levels[level]+1.7+(level===1&&Math.abs(x+88.9)<4?clamp(-z/6.8,0,5):0);
 }
 bird.scale.setScalar(Math.min(1,camera.aspect*.94));
 camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ');
 for(const [wing,s] of wings)wing.rotation.z=s*(.14+Math.sin(t*5)*.24);
 const progress=(t*68+1100)%5300;
 jet.position.set(1559-progress,Math.max(3.3,(progress-1550)*.17),-833+progress*.00135);
 jet.rotation.set(0,Math.PI,clamp((progress-1450)/400,0,.17),'YXZ');
 updateStairs();streamTiles(x,z,t);drawMap(t);
 let nearest='東京湾',dist=Infinity;
 rings.forEach(({ring,name},i)=>{
  const [_,a,b,c]=spots[i],d=Math.hypot(x-a,z-c);
  const active=flying?i>=4:floorIds[i]===level;
  ring.visible=active&&!stamps.has(i);
  if(active&&d<dist){nearest=name;dist=d}
  ring.rotation.y=yaw;ring.position.y=b+Math.sin(t*2)*.12;
  if(ring.visible&&d<(i<4?2.4:22)&&Math.abs(y-b)<(i<4?3:24)){
   stamps.add(i);try{localStorage.hanedaStamps=JSON.stringify([...stamps])}catch{}
   refresh();toast(stamps.size===spots.length?'全8か所を制覇！':name+'　✓  '+stamps.size+' / 8');
  }
 });
 $('area').textContent=flying?(dist<240?nearest:contains(airport.land,x,z)?'羽田空港':'空港周辺'):(dist<26?nearest:['3F 出発ロビー','4F 江戸小路','5F 展望デッキ'][level]);
 renderer.render(scene,camera);
}
$('hint').textContent=matchMedia('(pointer:coarse)').matches?'左で移動・画面をなぞって見回す':'WASD で移動　ドラッグで見回す　F で変身';
setTimeout(()=>$('hint').hidden=true,6800);
showScene();requestAnimationFrame(frame);
$('panorama').onclick=()=>{
 $('menu').close();fly(410,1350,930,-.02,-.59);
 $('hint').hidden=true;
};
let lastMap=-1;
$('mapButton').onclick=()=>{$('mapButton').classList.toggle('big');lastMap=-1};
function drawMap(time){
 if(time-lastMap<.12)return;
 lastMap=time;
 const [lon,lat]=coordinates();$('geo').href='https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=18/'+lat+'/'+lon;
 const big=$('mapButton').classList.contains('big'),canvas=$('chart');
 const w=canvas.width=canvas.clientWidth*2,h=canvas.height=canvas.clientHeight*2;
 const ctx=canvas.getContext('2d'),scale=flying?Math.min(w,h)/7350:w/270;
 ctx.fillStyle=flying?'#20577c':'#0b263e';ctx.fillRect(0,0,w,h);
 function point([a,b]){
  if(!flying)return [w/2+a*scale,h/2+(b-[17,-15,-54][level])*scale];
  return [w/2+((a-750)*.5-(b+1650)*.8660254)*scale,h/2+((a-750)*.8660254+(b+1650)*.5)*scale];
 }
 function path(p,col,thick=0){
  ctx.beginPath();p.forEach(q=>ctx.lineTo(...point(q)));
  if(thick){ctx.lineWidth=thick;ctx.strokeStyle=col;ctx.stroke()}
  else{ctx.fillStyle=col;ctx.fill()}
 }
 function label(s,p,col='white'){
  ctx.font='bold '+(big?24:17)+'px sans-serif';ctx.textAlign='center';
  ctx.lineWidth=4;ctx.strokeStyle='#09243e';ctx.strokeText(s,...point(p));
  ctx.fillStyle=col;ctx.fillText(s,...point(p));
 }
 if(flying){
  path(airport.land,'#768e89');
  if(big)airport.taxi.forEach(p=>path(p,'#adc2c5',2));
  airport.runways.forEach(([name,ref,a,b])=>{
   path([a,b],'#ffdc79',Math.max(3,60*scale));
   if(big)label(name+' '+ref,a);
  });
  airport.terminals.forEach(p=>path(p,'#fff'));
  if(big){label('T1',[316,-1359]);label('T2',[-93,-1953]);label('T3',[0,0])}
 }else{
  floors[level].forEach(p=>path(p,'#93baca'));
  if(!level)airport.counters.forEach(p=>path(p,'#245276'));
  if(level===1)shops.forEach(([a,b,c,d])=>path([[a-c,b-d],[a+c,b-d],[a+c,b+d],[a-c,b+d]],'#a35b36'));
  stairs.forEach(([l,a,b])=>{if(l===level)label('⇅',[a,b],'#ffdb6b')});
  if(big)spots.slice(0,4).forEach(([name,a,,b],i)=>{if(floorIds[i]===level)label(name,[a,b])});
 }
 const [a,b]=point([x,z]);ctx.translate(a,b);ctx.rotate(-yaw+(flying?Math.PI/3:0));
 ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,10);ctx.lineTo(0,6);ctx.lineTo(-10,10);ctx.closePath();
 ctx.fillStyle='#ff573d';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
 $('legend').textContent=big?lat+'° N  '+lon+'° E　閉じる':flying?'↑ 北 ・ 全体図':(level+3)+'F ・ フロア図';
}

// Local polynomial approximation of the inverse EPSG:6677 transform within the play area.
function coordinates(){
 const coefficients=[[139.77999999975344, 5.520031574451056e-06, -9.549036782621316e-06, -5.35011941097543e-13, 6.158872710614774e-13, 5.350122465137383e-13], [35.54999999945006, -7.803836744165844e-06, -4.511180766117171e-06, -1.316139051222722e-13, 4.315388251534474e-13, -3.796121378234664e-13]];
 const terms=[1,x,z,x*x,x*z,z*z];
 return coefficients.map(row=>row.reduce((sum,c,i)=>sum+c*terms[i],0).toFixed(6));
}
