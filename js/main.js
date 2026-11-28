import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {buildTrain} from './train.js';

const viewport=document.querySelector('#viewport');
const intro=document.querySelector('#intro');
const startButton=document.querySelector('#start');
const pauseLayer=document.querySelector('#pause');
const resumeButton=document.querySelector('#resume');
const crosshair=document.querySelector('#crosshair');
const prompt=document.querySelector('#prompt');
const clock=document.querySelector('#clock');
const objective=document.querySelector('#objective');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x080d13);
scene.fog=new THREE.FogExp2(0x11151a,.075);
const camera=new THREE.PerspectiveCamera(72,4/3,.08,90);
camera.position.set(0,1.62,-16.8);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(1);
renderer.setSize(480,360,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.8;
viewport.appendChild(renderer.domElement);
const ambient=new THREE.AmbientLight(0x89909b,.23);scene.add(ambient);
const moon=new THREE.DirectionalLight(0x71839a,.25);moon.position.set(-4,8,-6);scene.add(moon);
const {car,snow}=buildTrain(scene);

const keys=new Set();
const player={x:0,z:-16.8,yaw:0,pitch:0,velocity: new THREE.Vector3(),height:1.62};
let active=false,locked=false,last=performance.now(),elapsed=0,walkPhase=0;
const bounds={x:2.05,minZ:-18.1,maxZ:18.15};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function setPaused(value){
 active=!value;
 pauseLayer.classList.toggle('visible',value);
 if(value&&document.pointerLockElement)document.exitPointerLock();
}
function begin(){
 intro.classList.add('hidden');crosshair.style.display='block';active=true;
 renderer.domElement.requestPointerLock?.();
}
startButton.addEventListener('click',begin);
resumeButton.addEventListener('click',()=>{setPaused(false);renderer.domElement.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked&&active&&intro.classList.contains('hidden'))setPaused(true)});
document.addEventListener('mousemove',e=>{if(!locked)return;player.yaw-=e.movementX*.0021;player.pitch=clamp(player.pitch-e.movementY*.0018,-.72,.72)});
document.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Escape'&&active)setPaused(true)});
document.addEventListener('keyup',e=>keys.delete(e.code));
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
 if(moving){direction.normalize();const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?3.25:2.15;player.x=clamp(player.x+direction.x*speed*dt,-bounds.x,bounds.x);player.z=clamp(player.z+direction.z*speed*dt,bounds.minZ,bounds.maxZ);walkPhase+=dt*speed*3.4}
 return moving;
}
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;
 if(active){
  const moving=move(dt);
  const sway=Math.sin(elapsed*2.7)*.012+Math.sin(elapsed*5.4)*.004;
  camera.position.set(player.x,player.height+(moving?Math.sin(walkPhase)*.025:0)+sway,player.z);
  camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch+Math.sin(elapsed*2.7)*.003;
  objective.textContent=player.z<-12?'ОСМОТРИТЕСЬ. ПОЕЗД УЖЕ ИДЁТ.':'НЕ ЗАГЛЯДЫВАЙТЕ СЛИШКОМ ДОЛГО В ОКНА.';
  const p=snow.geometry.attributes.position;
  for(let i=0;i<p.count;i++){let z=p.getZ(i)+dt*5.5;if(z>35)z=-40;p.setZ(i,z);p.setX(i,p.getX(i)+Math.sin(elapsed+i)*dt*.18)}
  p.needsUpdate=true;
  clock.textContent='04:'+String(17+Math.floor(elapsed/60)%43).padStart(2,'0');
 }
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
const resize=()=>{const w=window.innerWidth,h=window.innerHeight;const aspect=w/h;camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(480,Math.round(480/aspect),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%'};
window.addEventListener('resize',resize);resize();
