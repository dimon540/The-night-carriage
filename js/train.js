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
 return canvasTexture((c,w,h)=>{c.fillStyle='#49372a';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const y=Math.random()*h;c.fillStyle=i%3?'rgba(13,8,5,.16)':'rgba(190,139,82,.12)';c.fillRect(0,y,w,1+Math.random()*3)}for(let i=0;i<30;i++){c.fillStyle='rgba(5,4,3,.18)';c.fillRect(Math.random()*w,0,1,h)}});
}
function fabricTexture(){
 return canvasTexture((c,w,h)=>{c.fillStyle='#303b38';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){c.fillStyle=(x+y)%16?'rgba(0,0,0,.10)':'rgba(180,165,125,.08)';c.fillRect(x,y,4,4)}});
}
function metalTexture(){
 return canvasTexture((c,w,h)=>{c.fillStyle='#343638';c.fillRect(0,0,w,h);for(let i=0;i<500;i++){c.fillStyle=i%2?'rgba(0,0,0,.12)':'rgba(220,210,190,.05)';c.fillRect(Math.random()*w,Math.random()*h,1,1)}});
}
export function buildTrain(scene){
 const mats={
  wall:new THREE.MeshStandardMaterial({color:0x51483c,roughness:.95,map:woodTexture()}),
  darkWood:new THREE.MeshStandardMaterial({color:0x38291f,roughness:.9,map:woodTexture()}),
  floor:new THREE.MeshStandardMaterial({color:0x292622,roughness:1}),
  ceiling:new THREE.MeshStandardMaterial({color:0x242321,roughness:1}),
  fabric:new THREE.MeshStandardMaterial({color:0x45534d,roughness:1,map:fabricTexture()}),
  brass:new THREE.MeshStandardMaterial({color:0x8a7047,metalness:.65,roughness:.45}),
  glass:new THREE.MeshStandardMaterial({color:0x111a20,roughness:.2,metalness:.1,emissive:0x07121b,emissiveIntensity:.5}),
  metal:new THREE.MeshStandardMaterial({color:0x414346,metalness:.7,roughness:.65,map:metalTexture()}),
  lamp:new THREE.MeshStandardMaterial({color:0xd6b36e,emissive:0xc18c36,emissiveIntensity:1.8})
 };
 const car=new THREE.Group();scene.add(car);
 // Long narrow passenger carriage: z=-18 is the sleeping end, z=+18 is the vestibule.
 box(4.8,.22,38,mats.floor,0,0,0,car);
 box(4.8,.25,38,mats.ceiling,0,3.35,0,car,false);
 box(.18,3.35,38,mats.wall,-2.4,1.67,0,car);
 box(.18,3.35,38,mats.wall,2.4,1.67,0,car);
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
   const light=new THREE.PointLight(0xc18d4c,.52,4);light.position.copy(lamp.position);car.add(light);
  }
 }
 // Four corridor windows on both sides, icy panes and heavy frames.
 for(let side of [-1,1])for(let i=0;i<5;i++){
  const z=-15+i*7.5,x=side*2.29;
  box(.035,1.12,1.75,mats.glass,x,2.22,z,car,false);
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
  const l=new THREE.PointLight(0xd4b67b,z>7?.32:.48,7,2);l.position.set(0,2.95,z);car.add(l);
 }
 // Snow beyond the glass: a drifting, low-poly point field.
 const snowCount=1500,positions=new Float32Array(snowCount*3);
 for(let i=0;i<snowCount;i++){positions[i*3]=(Math.random()-.5)*55;positions[i*3+1]=Math.random()*22-5;positions[i*3+2]=(Math.random()-.5)*75;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const snow=new THREE.Points(geo,new THREE.PointsMaterial({color:0xcbd5dc,size:.085,transparent:true,opacity:.78,sizeAttenuation:true}));scene.add(snow);
 const outside=new THREE.Mesh(new THREE.BoxGeometry(100,45,100),new THREE.MeshBasicMaterial({color:0x080f18,side:THREE.BackSide}));outside.position.y=8;scene.add(outside);

 // The Conductor: a tall, hunched silhouette with a brass clock-face and a weak lantern.
 const conductor=new THREE.Group();
 const coat=new THREE.MeshStandardMaterial({color:0x17191b,roughness:1});
 const coatEdge=new THREE.MeshStandardMaterial({color:0x292a29,roughness:1});
 const brassFace=new THREE.MeshStandardMaterial({color:0x9b8050,metalness:.65,roughness:.5});
 const voidMat=new THREE.MeshBasicMaterial({color:0x050505});
 const torso=new THREE.Mesh(new THREE.ConeGeometry(.48,1.65,6),coat);torso.position.y=1.15;torso.rotation.z=-.12;conductor.add(torso);
 const shoulders=new THREE.Mesh(new THREE.BoxGeometry(.95,.32,.48),coatEdge);shoulders.position.set(0,1.72,0);conductor.add(shoulders);
 for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,1.05,5),coat);arm.position.set(s*.52,1.15,.03);arm.rotation.z=s*.18;conductor.add(arm);const hand=new THREE.Mesh(new THREE.BoxGeometry(.17,.2,.17),voidMat);hand.position.set(s*.58,.58,.03);conductor.add(hand);}
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.14,.19,.35,5),coat);neck.position.set(0,2.02,.04);conductor.add(neck);
 const head=new THREE.Group();head.position.set(0,2.25,-.02);head.rotation.x=-.12;conductor.add(head);
 const clockFace=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.12,12),brassFace);clockFace.rotation.x=Math.PI/2;head.add(clockFace);
 const grin=new THREE.Mesh(new THREE.BoxGeometry(.26,.025,.025),voidMat);grin.position.set(0,-.13,.08);head.add(grin);
 for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,5,4),voidMat);eye.position.set(s*.12,.035,.085);head.add(eye);}
 const hat=new THREE.Mesh(new THREE.CylinderGeometry(.28,.35,.12,6),coat);hat.position.y=.34;head.add(hat);
 const lantern=new THREE.Group();lantern.position.set(-.62,.78,.12);conductor.add(lantern);
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,4,8,Math.PI),brassFace);handle.rotation.z=Math.PI;lantern.add(handle);
 const lampCore=new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),new THREE.MeshBasicMaterial({color:0xffc66b}));lampCore.position.y=-.16;lantern.add(lampCore);
 const lampLight=new THREE.SpotLight(0xffc36b,5,13,Math.PI/7,.45,1.4);lampLight.position.set(-.62,1.15,.2);lampLight.target.position.set(-.4,.2,3);conductor.add(lampLight,lampLight.target);
 conductor.position.set(0,0,1);conductor.rotation.y=Math.PI;scene.add(conductor);
 // Readable story props are canvas-painted, never loaded from image files.
 const noteTex=canvasTexture((c,w,h)=>{c.fillStyle='#c6b58f';c.fillRect(0,0,w,h);c.fillStyle='#473c2d';c.font='bold 17px monospace';c.fillText('НЕ ВЫХОДИ',18,42);c.fillText('В КОРИДОР',18,65);c.font='12px monospace';c.fillText('когда услышишь',18,102);c.fillText('щелчок компостера.',18,122);c.fillText('Ложись и не дыши.',18,162);for(let i=0;i<18;i++)c.fillRect(18,185+i*2,120+Math.random()*70,1)});
 const ticketTex=canvasTexture((c,w,h)=>{c.fillStyle='#c8b98e';c.fillRect(0,0,w,h);c.strokeStyle='#65563b';c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.fillStyle='#403727';c.textAlign='center';c.font='bold 20px monospace';c.fillText('БИЛЕТ',w/2,48);c.font='13px monospace';c.fillText('04:17  /  НОЧЬ',w/2,82);c.fillText('БЕЗ ОБРАТНОГО ПУТИ',w/2,120);c.setLineDash([4,4]);c.beginPath();c.moveTo(14,145);c.lineTo(w-14,145);c.stroke()});
 const props=[];
 const makeProp=(texture,x,y,z,kind,label)=>{
  const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(kind==='note'?0.42:0.48,kind==='note'?0.58:0.25),mat);
  mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;mesh.rotation.z=kind==='note'?-.12:0;car.add(mesh);
  mesh.userData={kind,label,active:true};props.push(mesh);return mesh;
 };
 makeProp(noteTex,-1.25,.92,-13.5,'note','Старая записка');
 makeProp(ticketTex,0,.04,-9.3,'ticket','Станция: Память');
 makeProp(ticketTex,0,.04,-2.5,'ticket','Вагон: Последний');
 makeProp(ticketTex,0,.04,5.2,'ticket','Без обратного пути');
 const hideSpots=[{x:-1.25,z:-13.5,label:'нижняя полка'},{x:1.25,z:-5,label:'нижняя полка'},{x:-1.25,z:12,label:'за шторкой'}];
 return {car,snow,materials:mats,props,hideSpots,conductor,conductorLight:lampLight};

}
