import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {buildTrain} from './train.js';
import {Story} from './story.js';
import {AudioEngine} from './audio.js';

const viewport=document.querySelector('#viewport');
const intro=document.querySelector('#intro');
const startButton=document.querySelector('#start');
const pauseLayer=document.querySelector('#pause');
const resumeButton=document.querySelector('#resume');
const crosshair=document.querySelector('#crosshair');
const prompt=document.querySelector('#prompt');
const scareOverlay=document.querySelector('#scare-overlay');
const cinematic=document.querySelector('#cinematic');
const cinemaLine=document.querySelector('#cinema-line');
const cinemaSkip=document.querySelector('#cinema-skip');
const sensitivityInput=document.querySelector('#look-sensitivity');
const sensitivityValue=document.querySelector('#look-value');
if(sensitivityInput){sensitivityInput.addEventListener('input',()=>{lookSensitivity=Number(sensitivityInput.value)*.00015;sensitivityValue.textContent=Number(sensitivityInput.value)<7?'НИЗКАЯ':Number(sensitivityInput.value)>13?'ВЫСОКАЯ':'СРЕДНЯЯ';});}
const clock=document.querySelector('#clock');
const objective=document.querySelector('#objective');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x080d13);
scene.fog=new THREE.FogExp2(0x15191b,.048);
const camera=new THREE.PerspectiveCamera(72,4/3,.08,90);
camera.position.set(0,1.62,-16.8);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(1);
renderer.setSize(480,360,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
viewport.appendChild(renderer.domElement);
const ambient=new THREE.AmbientLight(0xb0a99a,.62);scene.add(ambient);
const moon=new THREE.DirectionalLight(0x71839a,.25);moon.position.set(-4,8,-6);scene.add(moon);
const {car,snow,outsideWorld,props,hideSpots,conductor,conductorLight}=buildTrain(scene);
const story=new Story(document.querySelector('#dialogue'),objective);
const audio=new AudioEngine();

const keys=new Set();
const player={x:0,z:-16.8,yaw:Math.PI,pitch:0,velocity: new THREE.Vector3(),height:1.62};
let active=false,locked=false,last=performance.now(),elapsed=0,walkPhase=0,footstepTimer=0,lookSensitivity=.00135,lastPointerX=null,lastPointerY=null,pressureTimer=10,pressureCooldown=0;
const bounds={x:.68,minZ:-18.1,maxZ:18.15};
const raycaster=new THREE.Raycaster();
let hiding=false,crouched=false,dialogueUntil=0,act=1,tickets=0,keyObtained=false,conductorUnlocked=false,alarmCooldown=0,finale=false;
let conductorState='patrol',stateTimer=0,attackCooldown=0,lastSeenZ=0,lastSeenX=0;
let respawnGrace=0,actStartedAt=0,noteRead=false;
let scareBusy=false,scareOneDone=false,scareTwoDone=false,scareThreeDone=false;
function triggerScare(caption='ВАШ БИЛЕТ ПРОСРОЧЕН'){
 if(scareBusy||!active)return;scareBusy=true;scareOverlay.querySelector('.scare-caption').textContent=caption;scareOverlay.classList.add('active');audio.scare();
 window.setTimeout(()=>{scareOverlay.classList.remove('active');scareBusy=false;},620);
}
function nearestAction(){
 if(hiding)return {label:'E — ВЫБРАТЬСЯ ИЗ УКРЫТИЯ',type:'exit'};
 let best=null,bestD=2.15;
 for(const p of props){if(!p.userData.active)continue;const d=camera.position.distanceTo(p.getWorldPosition(new THREE.Vector3()));if(d<bestD){bestD=d;best={label:'E — '+p.userData.label.toUpperCase(),type:'prop',object:p}}}
 for(const h of hideSpots){const d=Math.hypot(player.x-h.x,player.z-h.z);if(d<1.25&&d<bestD){bestD=d;best={label:'E — СПРЯТАТЬСЯ ('+h.label.toUpperCase()+')',type:'hide',spot:h}}}
 return best;
}
function interact(){
 if(hiding){hiding=false;player.height=1.62;story.say('Вы снова в коридоре. Не задерживайтесь.');return;}
 if(Math.abs(player.z-1.8)<1.7&&player.x>.5){if(tickets>=3&&!conductorUnlocked){conductorUnlocked=true;keyObtained=true;story.say('Замок поддаётся. Внутри лежит холодный ключ с биркой «ТАМБУР». За дверью пахнет озоном и мокрой золой.');return;}if(!conductorUnlocked){story.say('Дверь купе проводника заперта. На табличке выцарапано: «Три прокола».');return;}}
 if(player.z>16.5){if(keyObtained&&!finale){finale=true;act=5;story.say('Белый свет заливает тамбур. Вместо снега — белые стены, край больничной койки и ровный сигнал аппарата. Поезд был последним местом, которое удерживало вас здесь. Контролёр — это борьба вашего сердца за ещё один удар.',16);objective.textContent='АКТ V — ПОСЛЕДНИЙ СИГНАЛ';audio.heartbeat();
  car.visible=false;conductor.visible=false;scene.background=new THREE.Color(0xe8e8e2);scene.fog=new THREE.Fog(0xe8e8e2,3,18);ambient.intensity=1.4;moon.intensity=.15;
  const white=new THREE.MeshStandardMaterial({color:0xe6e4dc,roughness:.9}),steel=new THREE.MeshStandardMaterial({color:0x9ca3a6,metalness:.7,roughness:.4}),screen=new THREE.MeshBasicMaterial({color:0x06120e});
  const bed=new THREE.Group();const mattress=new THREE.Mesh(new THREE.BoxGeometry(2.4,.28,3.1),white);mattress.position.y=.8;bed.add(mattress);const frame=new THREE.Mesh(new THREE.BoxGeometry(2.55,.12,3.2),steel);frame.position.y=.58;bed.add(frame);for(const x of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.6,6),steel);leg.position.set(x,.3,1.3);bed.add(leg);}bed.position.set(-1,0,-1);scene.add(bed);
  const monitor=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.35),steel);monitor.add(body);const display=new THREE.Mesh(new THREE.PlaneGeometry(.72,.42),screen);display.position.set(0,.2,.181);monitor.add(display);monitor.position.set(1.35,1.25,-2.1);scene.add(monitor);
  const points=[];for(let i=0;i<24;i++){const x=-.34+i*.03;const y=(i%12===5?-.05:i%12===6?.13:i%12===7?-.18:0);points.push(new THREE.Vector3(x,y,.19));}const ecg=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x5cff9b}));monitor.add(ecg);
  const glow=new THREE.PointLight(0xffffff,2.2,10);glow.position.set(0,3,-2);scene.add(glow);player.x=0;player.z=-5;player.yaw=Math.PI;return;}if(!keyObtained){story.say('Дверь хвостового тамбура заперта. Нужен ключ.');return;}}
 const action=nearestAction();if(!action)return;
 if(action.type==='hide'){hiding=true;player.height=.82;story.say('Вы затаились. Слышно только, как колёса бьют по стыкам рельсов.');return;}
 const obj=action.object;obj.userData.active=false;obj.visible=false;
 if(obj.userData.kind==='ticket'){tickets++;if(act===2){act=3;story.say('АКТ III — БИЛЕТЫ. Первый билет холоден, будто его только что вынули изо льда. Найдите ещё два. И не задерживайтесь под светом фонаря.',9);objective.textContent='АКТ III — СОБЕРИТЕ ТРИ БИЛЕТА';}else story.say('Билет найден: '+obj.userData.label+'. ('+tickets+'/3)');audio.paper();if(tickets===3){story.say('Три билета. На каждом прокол от старого компостера. Теперь нужно добраться до купе проводника.');objective.textContent='АКТ III — НАЙДИТЕ КУПЕ ПРОВОДНИКА';}}
 else if(obj.userData.kind==='note'){audio.paper();noteRead=true;if(act===1){act=2;actStartedAt=elapsed;objective.textContent='АКТ II — ПЕРВЫЙ ОБХОД';story.say('Записка дрожит в пальцах. Из конца вагона отвечает сухой двойной щелчок. Кто-то начал обход. Необходимо переждать его в купе.');audio.composterClick();}else story.say('«Не выходи в коридор, когда услышишь щелчок компостера. Ложись и не дыши». Почерк дрожит. Чернила ещё не высохли.');}
 else if(obj.userData.kind==='clue'){audio.paper();story.say(obj.userData.message,9);}
 else story.say('Бумага влажная и холодная. На ней проступает надпись: «Станция: Память».');
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function setPaused(value){
 active=!value;
 pauseLayer.classList.toggle('visible',value);
 audio.setPaused(value);
 if(value&&document.pointerLockElement)document.exitPointerLock();
}
let openingTimers=[];
let openingFinished=false;
function finishOpening(){
 if(openingFinished)return;openingFinished=true;
 openingTimers.forEach(clearTimeout);openingTimers=[];
 cinematic.classList.remove('active','phase-1','phase-2','phase-3');
 cinematic.setAttribute('aria-hidden','true');
 crosshair.style.display='block';active=true;
 story.say('Вы просыпаетесь на полустанке. За окном — снег и чёрные деревья. Часы показывают 04:17.',7);
 // The camera is controlled only while the game canvas owns the pointer.
 lastPointerX=null;lastPointerY=null;
}
function runOpeningCinematic(){
 cinematic.classList.add('active','phase-1');cinematic.setAttribute('aria-hidden','false');
 const beats=[
  [250,'04:17. Станция не значилась ни в одном расписании.'],
  [3900,'Снег шёл горизонтально. На платформе не было ни одного следа.'],
  [7600,'Поезд остановился без тормозного скрежета. Двери открылись сами.'],
  [11100,'В вагоне горела одна лампа. Остальные будто давно перегорели.'],
  [14600,'В конце коридора стоял человек. Фонарь был направлен в пол.'],
  [18100,'Когда вы моргнули, он оказался ближе.']
 ];
 beats.forEach(([delay,line],index)=>openingTimers.push(setTimeout(()=>{
  cinemaLine.textContent=line;
  cinematic.classList.remove('phase-1','phase-2','phase-3','phase-4','phase-5');
  cinematic.classList.add(index===0?'phase-1':index===1?'phase-2':index===2||index===3?'phase-3':index===4?'phase-4':'phase-5');
  if(index===1)audio.distantKnock();
  if(index===2)audio.carriageCreak();
  if(index===4){audio.composterClick();audio.conductorSteps(4);}
  if(index===5){audio.tensionHit();audio.distantKnock();}
 },delay)));
 openingTimers.push(setTimeout(finishOpening,21800));
}
function begin(){
 if(active||cinematic.classList.contains('active'))return;
 intro.classList.add('hidden');audio.start();
 runOpeningCinematic();
}
startButton.addEventListener('click',begin);
cinemaSkip.addEventListener('click',finishOpening);
function requestLookLock(){
 if(!active||cinematic.classList.contains('active'))return;
 if(renderer.domElement.requestPointerLock){
  try{const request=renderer.domElement.requestPointerLock();if(request&&request.catch)request.catch(()=>{locked=false;});}
  catch(_){locked=false;}
 }
}
renderer.domElement.addEventListener('click',requestLookLock);
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
let dragLooking=false;
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!active||cinematic.classList.contains('active')||e.button!==0)return;
 dragLooking=true;lastPointerX=e.clientX;lastPointerY=e.clientY;
 if(renderer.domElement.setPointerCapture){try{renderer.domElement.setPointerCapture(e.pointerId);}catch(_){}}
 requestLookLock();
});
renderer.domElement.addEventListener('pointerup',e=>{
 dragLooking=false;
 if(renderer.domElement.hasPointerCapture&&renderer.domElement.hasPointerCapture(e.pointerId)){try{renderer.domElement.releasePointerCapture(e.pointerId);}catch(_){}}
});
renderer.domElement.addEventListener('pointercancel',()=>{dragLooking=false;lastPointerX=null;lastPointerY=null;});
document.addEventListener('pointerlockchange',()=>{
 const wasLocked=locked;
 locked=document.pointerLockElement===renderer.domElement;
 if(locked){lastPointerX=null;lastPointerY=null;}
 else if(wasLocked&&active){setPaused(true);}
});
document.addEventListener('mousemove',e=>{
 if(!active||cinematic.classList.contains('active'))return;
 if(locked){
  player.yaw-=e.movementX*lookSensitivity;
  player.pitch=clamp(player.pitch-e.movementY*lookSensitivity*.78,-.72,.72);
 }
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!active||locked||!dragLooking||cinematic.classList.contains('active'))return;
 if(lastPointerX!==null&&lastPointerY!==null){
  const dx=e.clientX-lastPointerX,dy=e.clientY-lastPointerY;
  player.yaw-=dx*lookSensitivity;
  player.pitch=clamp(player.pitch-dy*lookSensitivity*.78,-.72,.72);
 }
 lastPointerX=e.clientX;lastPointerY=e.clientY;
});
document.addEventListener('pointerlockerror',()=>{locked=false;lastPointerX=null;lastPointerY=null;});
document.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Escape'&&active)setPaused(true)});
document.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyE'&&active){interact();}if((e.code==='KeyC'||e.code==='ControlLeft'||e.code==='ControlRight')&&active&&!hiding){crouched=!crouched;player.height=crouched?1.05:1.62;story.say(crouched?'Вы пригнулись. Шаги звучат тише.':'Вы выпрямились.');}});
window.addEventListener('blur',()=>{if(active)setPaused(true)});
function move(dt){
 const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
 const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
 const direction=new THREE.Vector3();
 if(keys.has('KeyW')||keys.has('ArrowUp'))direction.add(forward);
 if(keys.has('KeyS')||keys.has('ArrowDown'))direction.sub(forward);
 if(keys.has('KeyD')||keys.has('ArrowRight'))direction.add(right);
 if(keys.has('KeyA')||keys.has('ArrowLeft'))direction.sub(right);
 const moving=direction.lengthSq()>0;
 if(moving){direction.normalize();const speed=crouched?1.0:((keys.has('ShiftLeft')||keys.has('ShiftRight'))?3.25:2.15);player.x=clamp(player.x+direction.x*speed*dt,-bounds.x,bounds.x);player.z=clamp(player.z+direction.z*speed*dt,bounds.minZ,bounds.maxZ);walkPhase+=dt*speed*3.4}
 return moving;
}
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;
 if(active){
  const moving=hiding?false:move(dt);
  pressureTimer-=dt;pressureCooldown=Math.max(0,pressureCooldown-dt);
  if(act>=2&&!finale&&pressureTimer<=0&&pressureCooldown<=0){
   const roll=Math.random();
   if(roll<.34){audio.conductorSteps(Math.max(2,Math.hypot(player.x-conductor.position.x,player.z-conductor.position.z)));story.say('Из соседнего вагона доносятся тяжёлые шаги. Но соседнего вагона нет.',4);}
   else if(roll<.68){audio.whisper();story.say('В динамике шепчут ваше имя. Когда вы прислушиваетесь — звук обрывается.',4);}
   else {audio.tensionHit();story.say('Стук колёс на мгновение сбивается. Один удар звучит прямо за вашей спиной.',4);}
   pressureTimer=22+Math.random()*24;pressureCooldown=34;
  }
  footstepTimer-=dt;
  if(moving&&!hiding&&footstepTimer<=0){audio.footsteps(crouched);footstepTimer=crouched ? .68 : ((keys.has('ShiftLeft')||keys.has('ShiftRight')) ? .30 : .43);}
  if(!moving)footstepTimer=Math.min(footstepTimer,.12);
  if(act===2&&elapsed-actStartedAt>18&&!hiding&&conductorState==='patrol'&&player.z>-10){story.say('Лампы над головой гаснут одна за другой. Из динамика доносится неразборчивое объявление: «Пассажиру без билета… оставаться на месте».',9);actStartedAt=elapsed+9999;}
  if(act===3&&tickets===3&&player.z>8){act=4;actStartedAt=elapsed;story.say('АКТ IV — ОСТАНОВКА. Колёса скрежещут. Поезд замирает посреди снежного поля. За окнами перестают падать снежинки. Контролёр ждёт у двери проводника.',10);objective.textContent='АКТ IV — ДОБЕРИТЕСЬ ДО КУПЕ ПРОВОДНИКА';}
  conductor.visible=act>=2&&!finale;
  conductorLight.intensity=conductorState==='chase'?7.2:4.2+Math.sin(elapsed*2.1)*.7;
  alarmCooldown=Math.max(0,alarmCooldown-dt);
  attackCooldown=Math.max(0,attackCooldown-dt);
  respawnGrace=Math.max(0,respawnGrace-dt);
  stateTimer=Math.max(0,stateTimer-dt);
  const dx=player.x-conductor.position.x,dz=player.z-conductor.position.z;
  let threat=Math.hypot(dx,dz);
  if(act>=2&&!finale){
   if(conductorState==='patrol'){
    conductor.position.z=-4+Math.sin(elapsed*.22)*8;
    conductor.position.x=Math.sin(elapsed*.31)*.24;
    const detectionRange=crouched?4.2:7.5;
    if(respawnGrace<=0&&!hiding&&threat<detectionRange&&(moving||threat<4.2)){
     conductorState='chase';stateTimer=4.5;lastSeenX=player.x;lastSeenZ=player.z;
     story.say('ЩЕЛЧОК КОМПОСТЕРА. Контролёр резко поворачивается. Луч фонаря находит вас — БЕГИТЕ ИЛИ ПРЯЧЬТЕСЬ!',6);
     audio.composterClick();
    }
   }else if(conductorState==='chase'){
    if(!hiding){lastSeenX=player.x;lastSeenZ=player.z;stateTimer=4.5;}
    const tx=hiding?lastSeenX:player.x,tz=hiding?lastSeenZ:player.z;
    const vx=tx-conductor.position.x,vz=tz-conductor.position.z,len=Math.max(.001,Math.hypot(vx,vz));
    const speed=hiding?1.05:2.25;
    // Maintain personal space and prevent the inspector from clipping through the player.
    const stopDistance=hiding?1.65:1.28;
    const travel=Math.max(0,len-stopDistance);
    if(travel>0.001){
     const step=Math.min(travel,speed*dt);
     conductor.position.x=clamp(conductor.position.x+vx/len*step,-.34,.34);
     conductor.position.z=clamp(conductor.position.z+vz/len*step,-17.4,17.4);
    }
    conductor.rotation.y=Math.atan2(vx,vz);
    if(hiding&&threat>2.2){conductorState='search';stateTimer=3.8;}
    else if(stateTimer<=0){conductorState='search';stateTimer=3.8;}
   }else if(conductorState==='search'){
    const angle=elapsed*1.8;
    conductor.rotation.y+=Math.sin(angle)*dt*.7;
    conductor.position.x+=Math.sin(angle*1.3)*dt*.12;
    if(respawnGrace<=0&&!hiding&&threat<5.5&&(moving||threat<3.5)){conductorState='chase';stateTimer=4.5;story.say('Он услышал вас. Шаги ускоряются.');}
    else if(stateTimer<=0){conductorState='patrol';}
   }
   threat=Math.hypot(player.x-conductor.position.x,player.z-conductor.position.z);
   if(conductorState==='chase'&&respawnGrace<=0&&threat<1.52&&attackCooldown===0){
    attackCooldown=9;conductorState='patrol';stateTimer=0;
    story.say('ХОЛОДНАЯ РУКА СХВАТЫВАЕТ ВАС ЗА ГОРЛО. Циферблат щёлкает прямо перед глазами. Вы приходите в себя на полу купе. На этот раз он отступил в темноту…',8);
    audio.heartbeat();
    hiding=false;crouched=false;player.height=1.62;player.x=0;player.z=-15.8;
    conductor.position.set(0,0,-4);conductor.rotation.y=Math.PI;
    respawnGrace=9;alarmCooldown=9;lastSeenX=0;lastSeenZ=-15.8;
   }
   if(conductorState==='chase'&&respawnGrace<=0&&threat<6&&alarmCooldown===0&&!hiding){
    alarmCooldown=2.8;
    if(!story.element.classList.contains('visible'))story.say('Фонарь приближается. Контролёр идёт прямо на вас!',3);
   }
  }
  if(act===4&&player.z>16.5)objective.textContent='НАЙДИТЕ КЛЮЧ ОТ ХВОСТОВОГО ТАМБУРА';
  const action=nearestAction();prompt.textContent=action?action.label:'';
  story.update(dt);
  const sway=Math.sin(elapsed*2.7)*.012+Math.sin(elapsed*5.4)*.004;
  camera.position.set(player.x,player.height+(moving?Math.sin(walkPhase)*.025:0)+sway,player.z);
  camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch+Math.sin(elapsed*2.7)*.003;

  const p=snow.geometry.attributes.position;
  for(let i=0;i<p.count;i++){let z=p.getZ(i)-dt*(act===4?0:1.5);if(z< -40)z+=75;p.setZ(i,z);if(act!==4)p.setX(i,p.getX(i)+Math.sin(elapsed*.7+i)*dt*.12)}
  p.needsUpdate=true;
  if(act!==4&&!finale){outsideWorld.position.z-=dt*8.5;if(outsideWorld.position.z< -40)outsideWorld.position.z+=80;}
  if(act===4){outsideWorld.position.z=0;}
  // Subtle instability: the carriage breathes, but never shakes continuously.
  const pressure=act>=2&&!finale&&conductorState!=='patrol'?1:0;
  camera.rotation.z=Math.sin(elapsed*1.7)*.0015+pressure*Math.sin(elapsed*8)*.0025;
  clock.textContent='04:'+String(17+Math.floor(elapsed/60)%43).padStart(2,'0');
 }
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
const resize=()=>{const w=window.innerWidth,h=window.innerHeight;const aspect=w/h;camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(480,Math.round(480/aspect),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%'};
window.addEventListener('resize',resize);resize();
