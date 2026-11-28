import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const box = (w,h,d,material,x,y,z,parent,cast=true) => {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh);return mesh;
};
function canvasTexture(draw,w=256,h=256){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t;
}
function woodTexture(){
 return canvasTexture((c,w,h)=>{
  c.fillStyle='#49372a';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=32){c.fillStyle='rgba(15,9,5,.22)';c.fillRect(x,0,2,h);c.fillStyle='rgba(190,143,91,.10)';c.fillRect(x+5,0,1,h);}
  for(let i=0;i<95;i++){const y=Math.random()*h;c.strokeStyle=i%4?'rgba(15,9,5,.24)':'rgba(205,158,105,.17)';c.lineWidth=1+Math.random()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y-5,w*.65,y+6,w,y+Math.random()*4);c.stroke();}
  for(let i=0;i<24;i++){const x=Math.random()*w,y=Math.random()*h;c.fillStyle='rgba(8,6,4,.22)';c.beginPath();c.ellipse(x,y,3+Math.random()*8,2+Math.random()*4,0,0,Math.PI*2);c.fill();}
 });
}
function fabricTexture(){
 return canvasTexture((c,w,h)=>{
  c.fillStyle='#34423e';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){c.fillStyle=(x+y)%8?'rgba(4,8,7,.18)':'rgba(181,166,133,.13)';c.fillRect(x,y,2,2);}
  for(let y=0;y<h;y+=24){c.fillStyle='rgba(12,18,16,.20)';c.fillRect(0,y,w,2);}
  for(let i=0;i<140;i++){c.fillStyle='rgba(190,177,143,.10)';c.fillRect(Math.random()*w,Math.random()*h,1,2);}
 });
}
function metalTexture(){
 return canvasTexture((c,w,h)=>{
  c.fillStyle='#393a39';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=12){c.fillStyle='rgba(0,0,0,.17)';c.fillRect(0,y,w,1);}
  for(let i=0;i<420;i++){const x=Math.random()*w,y=Math.random()*h;c.fillStyle=i%3?'rgba(0,0,0,.16)':'rgba(222,211,184,.13)';c.fillRect(x,y,1+Math.random()*5,1);}
  for(let i=0;i<18;i++){c.strokeStyle='rgba(180,166,137,.12)';c.beginPath();const x=Math.random()*w,y=Math.random()*h;c.moveTo(x,y);c.lineTo(x+8+Math.random()*22,y-2+Math.random()*4);c.stroke();}
 });
}
function floorTexture(){
 return canvasTexture((c,w,h)=>{
  c.fillStyle='#292725';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=32){c.fillStyle='rgba(8,7,6,.55)';c.fillRect(0,y,w,3);c.fillStyle='rgba(151,130,101,.10)';c.fillRect(0,y+4,w,1);}
  for(let x=0;x<w;x+=64){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x,0,2,h);}
  for(let i=0;i<380;i++){c.fillStyle=i%2?'rgba(0,0,0,.17)':'rgba(173,153,121,.08)';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1);}
 });
}
function coatTexture(){
 return canvasTexture((c,w,h)=>{
  c.fillStyle='#17191b';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=3){c.fillStyle=x%2?'rgba(95,91,78,.12)':'rgba(0,0,0,.2)';c.fillRect(x,0,1,h);}
  for(let i=0;i<60;i++){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*8,2+Math.random()*18);}
  c.strokeStyle='rgba(120,112,94,.22)';c.lineWidth=2;c.beginPath();c.moveTo(w*.5,0);c.lineTo(w*.47,h);c.stroke();
 });
}
export function buildTrain(scene){
 const mats={
  wall:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.98,map:woodTexture()}),
  darkWood:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,map:woodTexture()}),
  floor:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.94,map:floorTexture()}),
  ceiling:new THREE.MeshStandardMaterial({color:0x242321,roughness:1}),
  fabric:new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,map:fabricTexture()}),
  brass:new THREE.MeshStandardMaterial({color:0x8a7047,metalness:.65,roughness:.45}),
  glass:new THREE.MeshBasicMaterial({color:0x8ba6b4,transparent:true,opacity:.10,depthWrite:false}),
  metal:new THREE.MeshStandardMaterial({color:0x414346,metalness:.7,roughness:.65,map:metalTexture()}),
  lamp:new THREE.MeshStandardMaterial({color:0xd6b36e,emissive:0xc18c36,emissiveIntensity:1.8})
 };
 const car=new THREE.Group();scene.add(car);
 // Long narrow passenger carriage: z=-18 is the sleeping end, z=+18 is the vestibule.
 box(4.8,.22,38,mats.floor,0,0,0,car);
 box(4.8,.25,38,mats.ceiling,0,3.35,0,car,false);
 // Window openings are real gaps in the side walls, not dark panes pasted over solid timber.
 const windowCenters=[-15,-7.5,0,7.5,15],windowWidth=1.75,windowBottom=1.62,windowTop=2.82;
 for(const side of [-1,1]){
  let cursor=-19;
  for(const center of windowCenters){
   const left=center-windowWidth/2,right=center+windowWidth/2;
   const span=left-cursor;
   if(span>0)box(.18,3.35,span,mats.wall,side*2.4,1.675,cursor+span/2,car);
   box(.18,windowBottom,windowWidth,mats.wall,side*2.4,windowBottom/2,center,car);
   box(.18,3.35-windowTop,windowWidth,mats.wall,side*2.4,windowTop+(3.35-windowTop)/2,center,car);
   cursor=right;
  }
  const span=19-cursor;
  if(span>0)box(.18,3.35,span,mats.wall,side*2.4,1.675,cursor+span/2,car);
 }
 // Authentic aged passenger-carriage finish: timber wainscot, inset panels and brass trim.
 for(const side of [-1,1]){
  for(let z=-17;z<=17;z+=2.8){
   box(.025,1.12,2.55,mats.darkWood,side*2.285,.72,z,car,false);
   box(.028,.055,2.58,mats.brass,side*2.265,1.30,z,car,false);
   box(.028,.045,2.58,mats.brass,side*2.265,.16,z,car,false);
   box(.03,1.02,.045,mats.brass,side*2.255,.72,z-1.27,car,false);
   box(.03,1.02,.045,mats.brass,side*2.255,.72,z+1.27,car,false);
  }
  box(.045,.24,36,mats.metal,side*2.27,.16,0,car,false);
  box(.075,.075,35,mats.brass,side*1.98,1.12,0,car,false);
 }
 const runnerMat=new THREE.MeshStandardMaterial({color:0x34332f,roughness:1,map:fabricTexture()});
 box(1.12,.018,37,runnerMat,0,.125,0,car,false);
 for(let z=-17;z<=17;z+=4.5)box(2.2,.025,.055,mats.metal,0,.14,z,car,false);
 // Corridor wall panels and ceiling ribs.
 for(let z=-18;z<=18;z+=2){
  box(.035,2.85,.045,mats.darkWood,-2.29,1.65,z,car,false);
  box(.035,2.85,.045,mats.darkWood,2.29,1.65,z,car,false);
  box(4.55,.08,.12,mats.darkWood,0,3.18,z,car,false);
 }
 // Compartment openings, four open bays alternating on both sides.
 for(let i=0;i<4;i++){
  const z=-13.5+i*8.5;
  for(const side of [-1,1]){
   const x=side*1.48;
   box(1.55,.12,3.65,mats.darkWood,x,.68,z,car);
   box(1.55,.10,3.65,mats.darkWood,x,2.35,z,car);
   box(1.48,.16,3.55,mats.fabric,x,.79,z,car);
   box(1.48,.14,3.55,mats.fabric,x,2.44,z,car);
   box(1.55,.10,.12,mats.brass,x,.9,z-1.72,car,false);
   box(1.55,.10,.12,mats.brass,x,2.55,z-1.72,car,false);
   box(.12,1.55,3.5,mats.darkWood,side*2.12,1.65,z,car);
   // Headboards, pillows and reading lamps.
   box(1.35,.55,.12,mats.darkWood,x,.96,z-1.5,car);
   box(.7,.13,.42,mats.fabric,x,.99,z-1.22,car);
   const lamp=box(.12,.08,.12,mats.lamp,side*1.72,2.85,z-1.35,car,false);
   const light=new THREE.PointLight(0xd3a765,.78,5);light.position.copy(lamp.position);car.add(light);
  }
 }
 // Four corridor windows on both sides, icy panes and heavy frames.
 for(let side of [-1,1])for(let i=0;i<5;i++){
  const z=-15+i*7.5,x=side*2.29;
  box(.025,1.12,1.75,mats.glass,x,2.22,z,car,false);
  box(.09,.09,1.9,mats.darkWood,side*2.22,2.82,z,car);
  box(.09,.09,1.9,mats.darkWood,side*2.22,1.62,z,car);
  box(.09,1.28,.09,mats.darkWood,side*2.22,2.22,z-.94,car);
  box(.09,1.28,.09,mats.darkWood,side*2.22,2.22,z+.94,car);
  box(.045,1.08,.045,mats.brass,side*2.16,2.22,z,car,false);
 }
 // End bulkheads, conductor door and locked rear vestibule.
 box(4.8,3.35,.22,mats.wall,0,1.67,-19,car);
 box(4.8,3.35,.22,mats.wall,0,1.67,19,car);
 box(1.25,2.65,.12,mats.darkWood,0,1.55,18.82,car);
 box(.06,2.5,.06,mats.brass,-.52,1.55,18.73,car,false);
 box(.12,.12,.12,mats.brass,.42,1.55,18.7,car,false);
 // Conductor's compartment door along right side near the middle.
 box(.12,2.35,1.05,mats.darkWood,2.26,1.48,1.8,car);
 box(.06,.12,.08,mats.brass,2.18,1.5,2.12,car,false);
 // Ceiling lamps, deliberately weak and uneven.
 for(let z=-16;z<=16;z+=5.5){
  box(.72,.035,.32,mats.metal,0,3.17,z,car,false);
  const bulb=new THREE.Mesh(new THREE.BoxGeometry(.48,.025,.18),mats.lamp);bulb.position.set(0,3.13,z);car.add(bulb);
  const l=new THREE.PointLight(0xe2c58e,z>7?.58:.72,9,1.7);l.position.set(0,2.95,z);car.add(l);
 }
 // Snow beyond the glass: a drifting, low-poly point field.
 // Outside world: layered pine silhouettes, snowbanks and distant station lights.
 const outsideWorld=new THREE.Group();scene.add(outsideWorld);
 const trunkMat=new THREE.MeshBasicMaterial({color:0x111a20});
 const pineMats=[0x17232a,0x1d2b31,0x24343a].map(color=>new THREE.MeshBasicMaterial({color}));
 const snowBankMat=new THREE.MeshBasicMaterial({color:0x9aa9ad});
 for(const side of [-1,1]){
  for(let i=0;i<38;i++){
   const z=-37+i*2.0+(Math.random()-.5)*1.3;
   const x=side*(5.8+Math.random()*13);
   const h=2.8+Math.random()*6.5;
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.09,.16,h*.32,5),trunkMat);
   trunk.position.set(x,h*.16,z);outsideWorld.add(trunk);
   for(let tier=0;tier<3;tier++){
    const radius=(.95+Math.random()*.55)*(1-tier*.19);
    const tree=new THREE.Mesh(new THREE.ConeGeometry(radius,h*(.42-tier*.035),5),pineMats[(i+tier)%pineMats.length]);
    tree.position.set(x,h*(.36+tier*.2),z);tree.rotation.y=(i%5)*.4;outsideWorld.add(tree);
   }
   if(i%7===0){
    const glow=new THREE.PointLight(0xe4b66e,.45,7,2);glow.position.set(x-side*1.2,1.8,z);outsideWorld.add(glow);
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.11,6,5),new THREE.MeshBasicMaterial({color:0xffd18a}));marker.position.copy(glow.position);outsideWorld.add(marker);
   }
  }
 }
 // Far horizon and snow-covered embankments frame the view through every window.
 for(const side of [-1,1]){
  const bank=new THREE.Mesh(new THREE.BoxGeometry(7,.45,85),snowBankMat);bank.position.set(side*6,-1.25,0);outsideWorld.add(bank);
  for(let i=0;i<9;i++){
   const hill=new THREE.Mesh(new THREE.ConeGeometry(5+Math.random()*4,4+Math.random()*5,5),pineMats[i%3]);
   hill.position.set(side*(17+Math.random()*7),1,-35+i*9);hill.rotation.z=side*.12;outsideWorld.add(hill);
  }
 }
 const distantMoon=new THREE.Mesh(new THREE.SphereGeometry(1.3,8,6),new THREE.MeshBasicMaterial({color:0x9cabb1}));
 distantMoon.position.set(-18,13,-32);outsideWorld.add(distantMoon);
 const snowCount=2300,positions=new Float32Array(snowCount*3);
 for(let i=0;i<snowCount;i++){positions[i*3]=(Math.random()-.5)*55;positions[i*3+1]=Math.random()*22-5;positions[i*3+2]=(Math.random()-.5)*75;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const snow=new THREE.Points(geo,new THREE.PointsMaterial({color:0xcbd5dc,size:.105,transparent:true,opacity:.88,sizeAttenuation:true}));outsideWorld.add(snow);
 const outside=new THREE.Mesh(new THREE.BoxGeometry(100,45,100),new THREE.MeshBasicMaterial({color:0x080f18,side:THREE.BackSide}));outside.position.y=8;scene.add(outside);

 // The Conductor: an unnaturally tall railway inspector in a weather-beaten greatcoat.
 const conductor=new THREE.Group();
 const coatMap=coatTexture();
 const coat=new THREE.MeshStandardMaterial({color:0x25272a,roughness:1,map:coatMap});
 const coatDark=new THREE.MeshStandardMaterial({color:0x101214,roughness:1,map:coatMap});
 const brassFace=new THREE.MeshStandardMaterial({color:0x9b8050,metalness:.72,roughness:.38});
 const brassTrim=new THREE.MeshStandardMaterial({color:0x57452b,metalness:.72,roughness:.48});
 const voidMat=new THREE.MeshBasicMaterial({color:0x020202});
 const body=new THREE.Group();body.position.y=.04;conductor.add(body);
 const torso=new THREE.Mesh(new THREE.CylinderGeometry(.27,.43,1.55,7,1),coat);torso.position.set(0,1.25,0);torso.rotation.z=-.17;body.add(torso);
 const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.43,.62,1.05,7,1,true),coatDark);skirt.position.set(0,.48,0);skirt.rotation.z=-.12;body.add(skirt);
 const lapel1=new THREE.Mesh(new THREE.BoxGeometry(.13,.82,.08),coatDark);lapel1.position.set(-.13,1.56,.235);lapel1.rotation.z=-.24;body.add(lapel1);
 const lapel2=lapel1.clone();lapel2.position.x=.13;lapel2.rotation.z=.24;body.add(lapel2);
 for(const s of [-1,1]){
  const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.25,6,5),coat);shoulder.position.set(s*.4,1.77,0);body.add(shoulder);
  const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.13,.19,.98,6),coat);sleeve.position.set(s*.48,1.22,.06);sleeve.rotation.z=s*.18;body.add(sleeve);
  const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.135,.14,.13,6),brassTrim);cuff.position.set(s*.53,.76,.06);body.add(cuff);
  const hand=new THREE.Mesh(new THREE.BoxGeometry(.14,.24,.14),coatDark);hand.position.set(s*.54,.59,.06);body.add(hand);
  for(let k=0;k<3;k++){const button=new THREE.Mesh(new THREE.SphereGeometry(.025,5,4),brassTrim);button.position.set(s*.04,1.55-k*.22,.27);body.add(button);}
 }
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,.32,6),coatDark);neck.position.set(0,2.02,.02);body.add(neck);
 const head=new THREE.Group();head.position.set(0,2.2,.02);head.rotation.x=-.2;head.rotation.z=-.16;body.add(head);
 const headShape=new THREE.Mesh(new THREE.SphereGeometry(.27,7,6),coatDark);headShape.scale.set(.82,1.05,.8);headShape.position.y=.05;head.add(headShape);
 const clockRim=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.1,16),brassTrim);clockRim.rotation.x=Math.PI/2;clockRim.position.z=.19;head.add(clockRim);
 const clockFace=new THREE.Mesh(new THREE.CylinderGeometry(.285,.285,.105,16),brassFace);clockFace.rotation.x=Math.PI/2;clockFace.position.z=.245;head.add(clockFace);
 const clockInner=new THREE.Mesh(new THREE.CircleGeometry(.245,16),new THREE.MeshBasicMaterial({color:0x4c3e2b}));clockInner.position.z=.303;head.add(clockInner);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const mark=new THREE.Mesh(new THREE.BoxGeometry(.018,.055,.012),brassTrim);mark.position.set(Math.sin(a)*.205,Math.cos(a)*.205,.316);mark.rotation.z=-a;head.add(mark);}
 const grin=new THREE.Mesh(new THREE.BoxGeometry(.23,.022,.018),voidMat);grin.position.set(0,-.13,.324);head.add(grin);
 for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),voidMat);eye.position.set(s*.12,.035,.325);head.add(eye);}
 const hat=new THREE.Group();hat.position.y=.34;head.add(hat);
 const crown=new THREE.Mesh(new THREE.CylinderGeometry(.22,.25,.2,7),coatDark);crown.position.y=.08;hat.add(crown);
 const brim=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.045,8),coat);hat.add(brim);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.253,.253,.045,8),brassTrim);band.position.y=.02;hat.add(band);
 // Long coat tails and a crooked collar create a hunched silhouette.
 const collar=new THREE.Mesh(new THREE.BoxGeometry(.62,.22,.4),coatDark);collar.position.set(0,1.9,.02);collar.rotation.z=-.16;body.add(collar);
 const lantern=new THREE.Group();lantern.position.set(-.67,.78,.15);body.add(lantern);
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.12,.022,5,10,Math.PI),brassFace);handle.rotation.z=Math.PI;lantern.add(handle);
 const cage=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.25,6,1,true),brassTrim);cage.position.y=-.15;lantern.add(cage);
 const lampCore=new THREE.Mesh(new THREE.SphereGeometry(.105,7,6),new THREE.MeshBasicMaterial({color:0xffc36b}));lampCore.position.y=-.16;lantern.add(lampCore);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.035,6),brassFace);cap.position.y=-.29;lantern.add(cap);
 const lampLight=new THREE.SpotLight(0xffc36b,6.5,17,Math.PI/6,.42,1.2);lampLight.position.set(-.67,1.15,.2);lampLight.target.position.set(-.35,.15,3);body.add(lampLight,lampLight.target);
 conductor.position.set(0,0,1);conductor.rotation.y=Math.PI;scene.add(conductor);
 // Readable story props are canvas-painted, never loaded from image files.
 const noteTex=canvasTexture((c,w,h)=>{c.fillStyle='#c6b58f';c.fillRect(0,0,w,h);c.fillStyle='#473c2d';c.font='bold 17px monospace';c.fillText('НЕ ВЫХОДИ',18,42);c.fillText('В КОРИДОР',18,65);c.font='12px monospace';c.fillText('когда услышишь',18,102);c.fillText('щелчок компостера.',18,122);c.fillText('Ложись и не дыши.',18,162);for(let i=0;i<18;i++)c.fillRect(18,185+i*2,120+Math.random()*70,1)});
 const ticketTexture=(destination)=>canvasTexture((c,w,h)=>{c.fillStyle='#c8b98e';c.fillRect(0,0,w,h);c.strokeStyle='#65563b';c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.fillStyle='#403727';c.textAlign='center';c.font='bold 20px monospace';c.fillText('БИЛЕТ',w/2,43);c.font='12px monospace';c.fillText('04:17  /  НОЧЬ',w/2,75);c.font='bold 13px monospace';c.fillText(destination,w/2,113);c.setLineDash([4,4]);c.beginPath();c.moveTo(14,145);c.lineTo(w-14,145);c.stroke();c.font='10px monospace';c.fillText('ОДИН ПРОЕЗД',w/2,177)});
 const props=[];
 const makeProp=(texture,x,y,z,kind,label)=>{
  const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(kind==='note'?0.42:0.48,kind==='note'?0.58:0.25),mat);
  mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;mesh.rotation.z=kind==='note'?-.12:0;car.add(mesh);
  mesh.userData={kind,label,active:true};props.push(mesh);return mesh;
 };
 makeProp(noteTex,-1.25,.92,-13.5,'note','Старая записка');
 makeProp(ticketTexture('СТАНЦИЯ: ПАМЯТЬ'),0,.04,-9.3,'ticket','Станция: Память');
 makeProp(ticketTexture('ВАГОН: ПОСЛЕДНИЙ'),0,.04,-2.5,'ticket','Вагон: Последний');
 makeProp(ticketTexture('БЕЗ ОБРАТНОГО ПУТИ'),0,.04,5.2,'ticket','Без обратного пути');
 const clueTex=canvasTexture((c,w,h)=>{c.fillStyle='#b9aa88';c.fillRect(0,0,w,h);c.fillStyle='#463a29';c.font='bold 15px monospace';c.fillText('СЛУЖЕБНАЯ',14,34);c.fillText('ЗАПИСЬ',14,55);c.font='11px monospace';c.fillText('04:17',14,88);c.fillText('НЕ СЧИТАЙТЕ',14,119);c.fillText('ОСТАНОВКИ',14,138);});
 const clueA=makeProp(clueTex,1.25,.92,-5.2,'clue','Служебная запись');clueA.userData.message='На обороте служебной записи: «Если поезд остановится, не смотрите в окна. За стеклом иногда стоят те, кто уже вышел». Бумага пахнет табаком.';
 const clueB=makeProp(clueTex,-1.25,.92,8.8,'clue','Расписание');clueB.userData.message='Расписание исписано одним и тем же временем: 04:17. Напротив каждой станции кто-то поставил крест. Последняя строка: «Возвращение не предусмотрено».';
 // Physical ticket puncher, bolted to the right wall and facing the corridor.
 const composterGroup=new THREE.Group();composterGroup.position.set(1.98,1.38,12.4);car.add(composterGroup);
 const composter=box(.46,.82,.42,mats.metal,0,0,0,composterGroup);
 box(.025,.48,.31,mats.darkWood,-.245,.04,0,composterGroup,false);
 box(.035,.055,.23,mats.brass,-.27,.19,0,composterGroup,false);
 const composterLever=box(.09,.24,.08,mats.brass,-.285,-.21,.15,composterGroup,false);composterLever.rotation.z=-.28;
 box(.025,.16,.28,mats.darkWood,-.245,.48,0,composterGroup,false);
 const composterLights=[];
 for(let i=0;i<3;i++){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),new THREE.MeshStandardMaterial({color:0x342d20,emissive:0x090806,emissiveIntensity:.2}));lamp.position.set(-.29,.34,-.09+i*.09);composterGroup.add(lamp);composterLights.push(lamp);}
 composter.userData={kind:'composter',label:'Прокомпостировать билет',active:true,lever:composterLever,lights:composterLights};props.push(composter);
 // Physical vestibule key, hidden until the conductor compartment is unlocked.
 const keyGroup=new THREE.Group();keyGroup.position.set(1.34,.12,2.75);keyGroup.visible=false;car.add(keyGroup);
 const keyMetal=new THREE.MeshStandardMaterial({color:0xb89a61,metalness:.82,roughness:.28});
 const keyRing=new THREE.Mesh(new THREE.TorusGeometry(.105,.025,6,14),keyMetal);keyRing.rotation.x=Math.PI/2;keyGroup.add(keyRing);
 const keyStem=new THREE.Mesh(new THREE.BoxGeometry(.27,.035,.045),keyMetal);keyStem.position.set(.16,0,0);keyGroup.add(keyStem);
 const keyTeeth=new THREE.Mesh(new THREE.BoxGeometry(.045,.075,.045),keyMetal);keyTeeth.position.set(.27,-.035,0);keyGroup.add(keyTeeth);
 keyGroup.userData={kind:'key',label:'Ключ хвостового тамбура',active:false};props.push(keyGroup);
 const hideSpots=[{x:0,z:-12.1,label:'нижняя полка'},{x:0,z:-5,label:'нижняя полка'},{x:0,z:12,label:'за шторкой'}];
 return {car,snow,outsideWorld,materials:mats,props,hideSpots,conductor,conductorLight:lampLight};

}
