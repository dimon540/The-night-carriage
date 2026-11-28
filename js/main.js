import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {buildTrain} from './train.js';
import {Story} from './story.js';
import {AudioEngine} from './audio.js';

const viewport=document.querySelector('#viewport');
const gameRoot=document.querySelector('#game');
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
const inventory=document.querySelector('#inventory');
const ending=document.querySelector('#ending');
const endingRestart=document.querySelector('#ending-restart');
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

const menuScene=new THREE.Scene();
menuScene.background=new THREE.Color(0x070c11);
menuScene.fog=new THREE.FogExp2(0x10171c,.018);
const menuCamera=new THREE.PerspectiveCamera(48,4/3,.1,120);
menuCamera.position.set(13,7.2,19);
menuCamera.lookAt(-1,1.8,-1.5);
const menuAmbient=new THREE.HemisphereLight(0x9eabb6,0x111316,.72);menuScene.add(menuAmbient);
const menuMoon=new THREE.DirectionalLight(0x9aadc0,1.25);menuMoon.position.set(-7,13,5);menuScene.add(menuMoon);
const menuTrain=new THREE.Group();menuScene.add(menuTrain);
const metal=new THREE.MeshStandardMaterial({color:0x20282c,metalness:.72,roughness:.42});
const edge=new THREE.MeshStandardMaterial({color:0x796344,metalness:.65,roughness:.38});
const darkGlass=new THREE.MeshStandardMaterial({color:0x080e12,metalness:.25,roughness:.2,emissive:0x080e12});
const litGlass=new THREE.MeshStandardMaterial({color:0xc49b5c,emissive:0x9b6b32,emissiveIntensity:1.25,roughness:.25});
const body=new THREE.Mesh(new THREE.BoxGeometry(15,2.8,2.8),metal);body.position.set(0,2.35,-2.2);menuTrain.add(body);
const roof=new THREE.Mesh(new THREE.BoxGeometry(14.7,.22,2.95),edge);roof.position.set(0,3.82,-2.2);menuTrain.add(roof);
const belt=new THREE.Mesh(new THREE.BoxGeometry(15,.2,2.86),edge);belt.position.set(0,1.9,-.76);menuTrain.add(belt);
for(let i=0;i<7;i++){
 const x=-6.1+i*2.02;
 const frame=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.28,.12),edge);frame.position.set(x,2.85,-.72);menuTrain.add(frame);
 const glass=new THREE.Mesh(new THREE.BoxGeometry(1.23,1.06,.08),i===3?darkGlass:litGlass);glass.position.set(x,2.86,-.64);menuTrain.add(glass);
 const mullion=new THREE.Mesh(new THREE.BoxGeometry(.045,1.02,.04),edge);mullion.position.set(x,2.86,-.57);menuTrain.add(mullion);
}
for(let i=0;i<8;i++){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.2,12),new THREE.MeshStandardMaterial({color:0x080a0b,metalness:.6,roughness:.7}));
 wheel.rotation.x=Math.PI/2;wheel.position.set(-6.3+i*1.8,1.05,-.63);menuTrain.add(wheel);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.22,10),edge);hub.rotation.x=Math.PI/2;hub.position.set(-6.3+i*1.8,1.05,-.5);menuTrain.add(hub);
}
const headlamp=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),new THREE.MeshBasicMaterial({color:0xffd995}));
headlamp.position.set(7.52,2.3,-.68);menuTrain.add(headlamp);
const headGlow=new THREE.PointLight(0xffc878,9,17,2);headGlow.position.set(7.8,2.6,1.1);menuScene.add(headGlow);
const platform=new THREE.Mesh(new THREE.PlaneGeometry(70,18),new THREE.MeshStandardMaterial({color:0x252a2b,roughness:.95}));
platform.rotation.x=-Math.PI/2;platform.position.set(0,.12,5.3);menuScene.add(platform);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x080d11,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.06;menuScene.add(ground);
for(let k=0;k<2;k++){
 const rail=new THREE.Mesh(new THREE.BoxGeometry(55,.12,.14),edge);rail.position.set(0,.18,-4.5+k*.95);menuScene.add(rail);
 for(let i=0;i<35;i++){const sleeper=new THREE.Mesh(new THREE.BoxGeometry(.22,.12,1.8),new THREE.MeshStandardMaterial({color:0x171718}));sleeper.position.set(-17+i,-.02,-4.95);menuScene.add(sleeper);}
}
// Station canopy recedes into the background, keeping the train silhouette clear.
for(let i=0;i<5;i++){
 const x=-16+i*8;
 const column=new THREE.Mesh(new THREE.BoxGeometry(.18,6,.18),new THREE.MeshStandardMaterial({color:0x242b2e,metalness:.45,roughness:.65}));
 column.position.set(x,3.1,14);menuScene.add(column);
 const beam=new THREE.Mesh(new THREE.BoxGeometry(8.2,.16,.22),edge);beam.position.set(x+4,6.1,14);menuScene.add(beam);
 const bulb=new THREE.PointLight(0xd9b477,i===2?22:10,i===2?20:11,2);bulb.position.set(x+4,5.8,13.3);menuScene.add(bulb);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshBasicMaterial({color:0xffd99b}));lamp.position.copy(bulb.position);menuScene.add(lamp);
}
const clockCanvas=document.createElement('canvas');clockCanvas.width=512;clockCanvas.height=256;
const cx=clockCanvas.getContext('2d');cx.fillStyle='#111719';cx.fillRect(0,0,512,256);cx.strokeStyle='#9b8058';cx.lineWidth=8;cx.strokeRect(8,8,496,240);
cx.fillStyle='#d7bd8d';cx.font='bold 112px Georgia';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('04:17',256,132);
const clockTexture=new THREE.CanvasTexture(clockCanvas);clockTexture.colorSpace=THREE.SRGBColorSpace;
const clockBoard=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.2),new THREE.MeshBasicMaterial({map:clockTexture}));
clockBoard.position.set(-8,5.2,8.35);menuScene.add(clockBoard);
const shadowPerson=new THREE.Group();
const coat=new THREE.Mesh(new THREE.ConeGeometry(.72,2.25,7),new THREE.MeshStandardMaterial({color:0x030506,roughness:1}));coat.position.y=1.15;shadowPerson.add(coat);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),new THREE.MeshStandardMaterial({color:0x050606}));head.position.y=2.45;shadowPerson.add(head);
const face=new THREE.Mesh(new THREE.CircleGeometry(.2,12),new THREE.MeshBasicMaterial({color:0xb28a52}));face.position.set(0,2.45,.29);shadowPerson.add(face);
shadowPerson.position.set(-1,1,-.52);shadowPerson.scale.set(.65,.9,.65);menuScene.add(shadowPerson);
const menuSnowCount=240,menuSnowPositions=new Float32Array(menuSnowCount*3);
for(let i=0;i<menuSnowCount;i++){menuSnowPositions[i*3]=(Math.random()-.5)*38;menuSnowPositions[i*3+1]=Math.random()*12;menuSnowPositions[i*3+2]=(Math.random()-.5)*32;}
const menuSnowGeometry=new THREE.BufferGeometry();menuSnowGeometry.setAttribute('position',new THREE.BufferAttribute(menuSnowPositions,3));
const menuSnow=new THREE.Points(menuSnowGeometry,new THREE.PointsMaterial({color:0xcbd3d7,size:.038,transparent:true,opacity:.48}));menuScene.add(menuSnow);
const ambient=new THREE.AmbientLight(0xb0a99a,.62);scene.add(ambient);
const moon=new THREE.DirectionalLight(0x71839a,.25);moon.position.set(-4,8,-6);scene.add(moon);
const {car,snow,outsideWorld,props,hideSpots,conductor,conductorLight}=buildTrain(scene);
const story=new Story(document.querySelector('#dialogue'),objective);
const audio=new AudioEngine();
const menuSoundButton=document.getElementById('menu-sound');
intro.addEventListener('pointerdown',e=>{
 if(e.target.closest('#menu-sound'))return;
 if(audio.soundEnabled&&!audio.menuStarted){audio.startMenuAmbient();if(menuSoundButton)menuSoundButton.textContent='ЗВУК: ВКЛ';}
});
menuSoundButton?.addEventListener('click',e=>{
 e.stopPropagation();
 const enabled=!audio.soundEnabled;
 audio.setSoundEnabled(enabled);
 if(enabled&&!audio.menuStarted)audio.startMenuAmbient();
 menuSoundButton.textContent=enabled?'ЗВУК: ВКЛ':'ЗВУК: ВЫКЛ';
 menuSoundButton.setAttribute('aria-pressed',String(enabled));
});


const keys=new Set();
const player={x:0,z:-16.8,yaw:Math.PI,pitch:0,velocity: new THREE.Vector3(),height:1.62};
let active=false,locked=false,last=performance.now(),elapsed=0,walkPhase=0,footstepTimer=0,lookSensitivity=.00135,lastPointerX=null,lastPointerY=null,pressureTimer=10,pressureCooldown=0;
const bounds={x:.68,minZ:-18.1,maxZ:18.15};
const raycaster=new THREE.Raycaster();
let hiding=false,crouched=false,act=1,tickets=0,composterCount=0,keyObtained=false,conductorUnlocked=false,alarmCooldown=0,finale=false;
let hideHold=0,patrolSurvived=false,conductorFootstepTimer=1.4;
let finaleECG=null,finaleECGClock=0,finaleElapsed=0,finaleBeatOne=false,finaleBeatTwo=false,endingShown=false;
let conductorState='patrol',stateTimer=0,attackCooldown=0,lastSeenZ=0,lastSeenX=0;
let respawnGrace=0,actStartedAt=0;
let scareBusy=false,scareOneDone=false;
function triggerScare(caption='ВАШ БИЛЕТ ПРОСРОЧЕН'){
 if(scareBusy||!active)return;scareBusy=true;scareOverlay.querySelector('.scare-caption').textContent=caption;scareOverlay.classList.add('active');audio.scare();
 window.setTimeout(()=>{scareOverlay.classList.remove('active');scareBusy=false;},620);
}
function refreshInventory(){
 if(!inventory)return;
 inventory.textContent=`БИЛЕТЫ ${tickets}/3   ·   ПРОКОЛЫ ${composterCount}/3`;
 inventory.classList.toggle('visible',tickets>0);
}
function nearestAction(){
 if(hiding)return {label:'E — ВЫБРАТЬСЯ ИЗ УКРЫТИЯ',type:'exit'};
 if(player.z>16.5)return {label:'E — ОТКРЫТЬ ХВОСТОВОЙ ТАМБУР',type:'door'};
 if(!conductorUnlocked&&Math.abs(player.z-1.8)<1.7&&player.x>.5)return {label:'E — ДВЕРЬ КУПЕ ПРОВОДНИКА',type:'door'};
 let best=null,bestD=2.15;
 for(const p of props){if(!p.userData.active)continue;const d=camera.position.distanceTo(p.getWorldPosition(new THREE.Vector3()));if(d<bestD){bestD=d;best={label:'E — '+p.userData.label.toUpperCase(),type:'prop',object:p}}}
 for(const h of hideSpots){const d=Math.hypot(player.x-h.x,player.z-h.z);if(d<1.25&&d<bestD){bestD=d;best={label:'E — СПРЯТАТЬСЯ ('+h.label.toUpperCase()+')',type:'hide',spot:h}}}
 return best;
}
function interact(){
 if(hiding){hiding=false;hideHold=0;gameRoot.classList.remove('hiding');player.height=1.62;story.say('Вы снова в коридоре. Не задерживайтесь.');return;}
 if(Math.abs(player.z-1.8)<1.7&&player.x>.5){if(tickets>=3&&composterCount>=3&&!conductorUnlocked){conductorUnlocked=true;keyObtained=true;story.say('Замок поддаётся. Внутри лежит холодный ключ с биркой «ТАМБУР». За дверью пахнет озоном и мокрой золой.');objective.textContent='АКТ IV — ОТКРОЙТЕ ХВОСТОВОЙ ТАМБУР';return;}if(!conductorUnlocked){story.say(composterCount<3?'Дверь заперта. На табличке: «Сначала предъявите три билета компостеру».':'Дверь купе проводника заперта.');return;}}
 if(player.z>16.5){if(keyObtained&&!finale){finale=true;act=5;story.say('Белый свет заливает тамбур. Вместо снега — белые стены, край больничной койки и ровный сигнал аппарата. Поезд был последним местом, которое удерживало вас здесь. Контролёр — это борьба вашего сердца за ещё один удар.',16);objective.textContent='АКТ V — ПОСЛЕДНИЙ СИГНАЛ';audio.heartbeat();
  finaleElapsed=0;finaleBeatOne=false;finaleBeatTwo=false;endingShown=false;ending?.classList.remove('visible');
  car.visible=false;conductor.visible=false;outsideWorld.visible=false;snow.visible=false;hiding=false;crouched=false;gameRoot.classList.remove('hiding');player.height=1.62;player.pitch=0;scene.background=new THREE.Color(0xe8e8e2);scene.fog=new THREE.Fog(0xe8e8e2,5,24);ambient.intensity=1.4;moon.intensity=.15;
  const white=new THREE.MeshStandardMaterial({color:0xe6e4dc,roughness:.9}),wallMat=new THREE.MeshStandardMaterial({color:0xd7d8d2,roughness:.96}),steel=new THREE.MeshStandardMaterial({color:0x9ca3a6,metalness:.7,roughness:.4}),screen=new THREE.MeshBasicMaterial({color:0x06120e}),glass=new THREE.MeshBasicMaterial({color:0xcbdde0});
  // A compact hospital room replaces the carriage around the player.
  const roomFloor=new THREE.Mesh(new THREE.BoxGeometry(14,.18,24),white);roomFloor.position.set(0,-.18,-4);scene.add(roomFloor);
  const backWall=new THREE.Mesh(new THREE.BoxGeometry(14,5,.22),wallMat);backWall.position.set(0,2.35,-16);scene.add(backWall);
  const frontWall=new THREE.Mesh(new THREE.BoxGeometry(14,5,.22),wallMat);frontWall.position.set(0,2.35,8);scene.add(frontWall);
  for(const x of [-7,7]){const sideWall=new THREE.Mesh(new THREE.BoxGeometry(.22,5,24),wallMat);sideWall.position.set(x,2.35,-4);scene.add(sideWall);}
  const ceiling=new THREE.Mesh(new THREE.BoxGeometry(14,.18,24),white);ceiling.position.set(0,4.9,-4);scene.add(ceiling);
  const windowGlass=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.1),glass);windowGlass.position.set(-3.2,2.8,7.86);scene.add(windowGlass);
  for(const x of [-5.2,-1.2]){const curtain=new THREE.Mesh(new THREE.BoxGeometry(.18,2.5,.16),new THREE.MeshStandardMaterial({color:0x9daeb0,roughness:1}));curtain.position.set(x,2.65,7.65);scene.add(curtain);}
  const ceilingLamp=new THREE.Mesh(new THREE.BoxGeometry(1.7,.08,.55),new THREE.MeshBasicMaterial({color:0xffffff}));ceilingLamp.position.set(0,4.72,-1);scene.add(ceilingLamp);
  const bed=new THREE.Group();const mattress=new THREE.Mesh(new THREE.BoxGeometry(2.4,.28,3.1),white);mattress.position.y=.8;bed.add(mattress);const sheet=new THREE.Mesh(new THREE.BoxGeometry(2.28,.09,2.25),new THREE.MeshStandardMaterial({color:0xbfc9c8,roughness:1}));sheet.position.set(0,1,-.15);bed.add(sheet);const pillow=new THREE.Mesh(new THREE.BoxGeometry(.92,.16,.62),white);pillow.position.set(0,1.03,-1.12);bed.add(pillow);const frame=new THREE.Mesh(new THREE.BoxGeometry(2.55,.12,3.2),steel);frame.position.y=.58;bed.add(frame);for(const x of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.6,6),steel);leg.position.set(x,.3,1.3);bed.add(leg);const rail=new THREE.Mesh(new THREE.BoxGeometry(.06,.72,2.5),steel);rail.position.set(x*1.2,1.2,0);bed.add(rail);}bed.position.set(-1.65,0,.35);scene.add(bed);
  const monitor=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.35),steel);monitor.add(body);const display=new THREE.Mesh(new THREE.PlaneGeometry(.72,.42),screen);display.position.set(0,.2,.181);monitor.add(display);monitor.position.set(1.35,1.25,-2.1);monitor.rotation.y=Math.PI;scene.add(monitor);
  const points=[];for(let i=0;i<24;i++){const x=-.34+i*.03;points.push(new THREE.Vector3(x,0,.19));}finaleECG=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x5cff9b}));monitor.add(finaleECG);
  const ivStand=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,2.5,6),steel);pole.position.y=1.25;ivStand.add(pole);const hook=new THREE.Mesh(new THREE.TorusGeometry(.16,.025,5,12,Math.PI),steel);hook.position.y=2.45;ivStand.add(hook);const bag=new THREE.Mesh(new THREE.BoxGeometry(.28,.42,.12),new THREE.MeshBasicMaterial({color:0xc6d8d5,transparent:true,opacity:.75}));bag.position.set(.12,2.05,0);ivStand.add(bag);ivStand.position.set(-2.9,0,-1.4);scene.add(ivStand);
  const cabinet=new THREE.Mesh(new THREE.BoxGeometry(.75,.85,.65),steel);cabinet.position.set(2.8,.42,-1.4);scene.add(cabinet);
  const glow=new THREE.PointLight(0xffffff,2.2,12);glow.position.set(0,3.8,-2);scene.add(glow);player.x=0;player.z=-5;player.yaw=Math.PI;finaleECGClock=0;objective.textContent='АКТ V — СЛУШАЙТЕ СИГНАЛ';return;}if(!keyObtained){story.say('Дверь хвостового тамбура заперта. Нужен ключ.');return;}}
 const action=nearestAction();if(!action)return;
 if(action.type==='hide'){hiding=true;hideHold=0;gameRoot.classList.add('hiding');player.height=.82;story.say('Вы затаились. Сквозь узкую щель виден только пол коридора. Не шевелитесь.');return;}
 const obj=action.object;
 if(obj.userData.kind==='composter'){
  if(tickets===0){story.say('Компостер щёлкает вхолостую. Сначала соберите три билета.');return;}
  if(composterCount>=tickets||composterCount>=3){story.say('Все найденные билеты уже прокомпостированы.');return;}
  composterCount++;audio.composterClick();
  story.say(['Билет входит с сопротивлением. На нём проступает дата: 04:17.','Второй прокол. Изнутри машины доносится тихий стук, будто кто-то отвечает.','Третий билет исчезает в щели. Компостер сам закрывает заслонку.'][composterCount-1],7);
  if(obj.userData.lever)obj.userData.lever.rotation.z=-.28-composterCount*.48;
  if(obj.userData.lights&&obj.userData.lights[composterCount-1]){const lamp=obj.userData.lights[composterCount-1];lamp.material.color.setHex(0x9be0a1);lamp.material.emissive.setHex(0x2b8b42);lamp.material.emissiveIntensity=1.8;}
  refreshInventory();
  if(composterCount===3){objective.textContent='АКТ IV — ВЕРНИТЕСЬ К КУПЕ ПРОВОДНИКА';story.say('Три билета приняты. В глубине вагона щёлкает замок купе проводника.',8);}
  return;
 }
 obj.userData.active=false;obj.visible=false;
 if(obj.userData.kind==='ticket'){tickets++;refreshInventory();story.say('Билет найден: '+obj.userData.label+'. ('+tickets+'/3)');audio.paper();if(tickets===3&&patrolSurvived){story.say('Три билета. На каждом прокол от старого компостера. Теперь нужно добраться до купе проводника.');objective.textContent='АКТ III — НАЙДИТЕ КУПЕ ПРОВОДНИКА';}else if(tickets===3){story.say('Три билета собраны. Но шаги всё ещё рядом. Сначала переждите обход в укрытии.');}}
 else if(obj.userData.kind==='note'){audio.paper();if(act===1){act=2;actStartedAt=elapsed;objective.textContent='АКТ II — СПРЯЧЬТЕСЬ И ПЕРЕЖДИТЕ ОБХОД';story.say('Записка дрожит в пальцах. Из конца вагона отвечает сухой двойной щелчок. Кто-то начал обход. Найдите нижнюю полку, спрячьтесь и переждите шаги.');audio.composterClick();}else story.say('«Не выходи в коридор, когда услышишь щелчок компостера. Ложись и не дыши». Почерк дрожит. Чернила ещё не высохли.');}
 else if(obj.userData.kind==='clue'){audio.paper();story.say(obj.userData.message,9);}
 else story.say('Бумага влажная и холодная. На ней проступает надпись: «Станция: Память».');
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function setPaused(value){
 active=!value;
 if(value)keys.clear();
 pauseLayer.classList.toggle('visible',value);
 audio.setPaused(value);
 if(value&&document.pointerLockElement)document.exitPointerLock();
}
resumeButton.addEventListener('click',()=>{
 setPaused(false);
 lastPointerX=null;lastPointerY=null;
 requestLookLock();
});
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
endingRestart?.addEventListener('click',()=>window.location.reload());
cinemaSkip.addEventListener('click',finishOpening);
function requestLookLock(){
 if(!active||locked||cinematic.classList.contains('active'))return;
 if(renderer.domElement.requestPointerLock){
  try{const request=renderer.domElement.requestPointerLock();if(request&&request.catch)request.catch(()=>{locked=false;});}
  catch(_){locked=false;}
 }
}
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
window.addEventListener('blur',()=>{if(active)setPaused(true);keys.clear();});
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
  if(act===2&&!patrolSurvived){
   if(hiding){
    hideHold+=dt;
    if(hideHold>=8){
     patrolSurvived=true;act=3;hideHold=0;
     audio.composterClick();audio.conductorSteps(2.5);
     story.say('Шаги остановились прямо за стеной. Полоса фонаря медленно проходит по полу — и исчезает. Путь свободен. Нажмите E, чтобы выбраться из укрытия.',10);
     objective.textContent=tickets===3?'АКТ III — НАЙДИТЕ КУПЕ ПРОВОДНИКА':'АКТ III — СОБЕРИТЕ ТРИ БИЛЕТА';
     if(tickets===3)story.say('Три билета уже у вас. На каждом прокол от старого компостера. Теперь нужно добраться до купе проводника.',8);
    }
   }else hideHold=0;
  }
  if(act===2&&conductorState==='patrol'){
   conductorFootstepTimer-=dt;
   if(conductorFootstepTimer<=0){
    const distanceToInspector=Math.hypot(player.x-conductor.position.x,player.z-conductor.position.z);
    if(distanceToInspector<12)audio.conductorSteps(distanceToInspector);
    conductorFootstepTimer=1.45+Math.random()*.55;
   }
  }
  footstepTimer-=dt;
  if(moving&&!hiding&&footstepTimer<=0){audio.footsteps(crouched);footstepTimer=crouched ? .68 : ((keys.has('ShiftLeft')||keys.has('ShiftRight')) ? .30 : .43);}
  if(!moving)footstepTimer=Math.min(footstepTimer,.12);
  if(act===2&&elapsed-actStartedAt>18&&!hiding&&conductorState==='patrol'&&player.z>-10){story.say('Лампы над головой гаснут одна за другой. Из динамика доносится неразборчивое объявление: «Пассажиру без билета… оставаться на месте».',9);actStartedAt=elapsed+9999;}
  if(act===3&&tickets===3&&player.z>8){act=4;actStartedAt=elapsed;story.say('АКТ IV — ОСТАНОВКА. Колёса скрежещут. Поезд замирает посреди снежного поля. За окнами перестают падать снежинки. Контролёр ждёт у двери проводника. Но сначала — старый компостер у хвостовой двери.',10);objective.textContent='АКТ IV — ПРОКОМПОСТИРУЙТЕ ТРИ БИЛЕТА';}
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
    conductor.position.z=-4+Math.sin(elapsed*.28)*8;
    conductor.position.x=Math.sin(elapsed*.31)*.24;
    // The face and lantern must lead the patrol, never trail behind it.
    const patrolVelocityZ=Math.cos(elapsed*.28)*2.24;
    const patrolVelocityX=Math.cos(elapsed*.31)*.0744;
    conductor.rotation.y=Math.atan2(patrolVelocityX,patrolVelocityZ);
    if(conductor.children[0]){
     conductor.children[0].rotation.z=Math.sin(elapsed*5.2)*.018;
     conductor.children[0].position.y=.04+Math.abs(Math.sin(elapsed*5.2))*.025;
    }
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
    if(!scareOneDone){triggerScare('ВАШЕ ВРЕМЯ ИСТЕКЛО');scareOneDone=true;}
    audio.heartbeat();
    hiding=false;gameRoot.classList.remove('hiding');crouched=false;player.height=1.62;player.x=0;player.z=-15.8;
    conductor.position.set(0,0,-4);conductor.rotation.y=0;
    respawnGrace=9;alarmCooldown=9;lastSeenX=0;lastSeenZ=-15.8;
   }
   if(conductorState==='chase'&&respawnGrace<=0&&threat<6&&alarmCooldown===0&&!hiding){
    alarmCooldown=2.8;
    if(!story.element.classList.contains('visible'))story.say('Фонарь приближается. Контролёр идёт прямо на вас!',3);
   }
  }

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
  if(finale){
   finaleElapsed+=dt;
   if(finaleElapsed>7&&!finaleBeatOne){finaleBeatOne=true;story.say('Стук колёс постепенно исчезает. Вы больше не чувствуете движения поезда.',7);}
   if(finaleElapsed>15&&!finaleBeatTwo){finaleBeatTwo=true;story.say('На мониторе остаётся только одна зелёная линия. За дверью кто-то тихо произносит: «04:17».',8);}
   if(finaleElapsed>25&&!endingShown){endingShown=true;ending?.classList.add('visible');active=false;keys.clear();audio.fadeOut(5);}
  }
  if(finaleECG){
   finaleECGClock+=dt;
   const values=finaleElapsed>15?Array(24).fill(0):[0,0,0,.012,.025,.012,0,-.025,.20,-.13,.02,0,0,.018,.035,.018,0,0,0,0,0,0,0,0];
   const offset=Math.floor(finaleECGClock*23)%values.length;
   const attribute=finaleECG.geometry.attributes.position;
   for(let i=0;i<attribute.count;i++)attribute.setY(i,values[(i+offset)%values.length]);
   attribute.needsUpdate=true;
  }
  clock.textContent='04:'+String(17+Math.floor(elapsed/60)%43).padStart(2,'0');
 }
 if(!intro.classList.contains('hidden')){
  const t=now*.001;
  menuTrain.position.x=Math.sin(t*.11)*.28;
  menuTrain.position.z=-2.2+Math.sin(t*.07)*.08;
  menuTrain.rotation.y=Math.sin(t*.08)*.008;
  headGlow.intensity=8.5+Math.sin(t*1.7)*1.1;
  shadowPerson.visible=Math.sin(t*.21)>.72;
  menuCamera.position.x=13+Math.sin(t*.055)*.45;
  menuCamera.lookAt(-1,1.8,-1.5);
  const mp=menuSnow.geometry.attributes.position;
  for(let i=0;i<mp.count;i++){let y=mp.getY(i)-dt*(.35+(i%5)*.07);let x=mp.getX(i)-dt*.18;if(y<0){y=12; x=(Math.random()-.5)*38;}mp.setY(i,y);mp.setX(i,x);}
  mp.needsUpdate=true;
  renderer.render(menuScene,menuCamera);
 }else renderer.render(scene,camera);
}
requestAnimationFrame(animate);
const resize=()=>{const w=window.innerWidth,h=window.innerHeight;const aspect=w/h;camera.aspect=aspect;camera.updateProjectionMatrix();menuCamera.aspect=aspect;menuCamera.updateProjectionMatrix();renderer.setSize(480,Math.round(480/aspect),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%'};
window.addEventListener('resize',resize);resize();
