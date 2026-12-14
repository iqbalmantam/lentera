/* ---------- hewan pendamping ---------- */
const PETS={
  kunang:{name:'Kunang Lentera',desc:'XP yang didapat +15%.',from:'Temui Nyai Sekar',own:()=>S.main>=1,say:'Kunang kecil dari Lentera Agung ikut bersamamu.'},
  lendir:{name:'Lendir Jinak',desc:'Memulihkan 2% darah tiap 3 detik.',from:'Kalahkan Ratu Akar',own:()=>S.main>=2,say:'Seekor lendir kecil yang jinak mengikutimu.'},
  anjing:{name:'Anak Serigala',desc:'Menggigit musuh yang menyerangmu.',from:'Selesaikan misi serigala Pak Bram',own:()=>!!(S.side.wolf&&S.side.wolf.state===2),say:'Anak serigala memilihmu jadi kawannya.'}
};
const petBonus=id=>S.pet===id&&PETS[id].own();
let pet=null;
function petRig(id){
  if(id==='kunang'){const g=new THREE.Group(),mat=emissive('#ffd35a',2.2),body=new THREE.Group();g.add(body);
    body.add(new THREE.Mesh(ICO(.2,1),mat));const wm=new THREE.MeshBasicMaterial({color:C('#d9f6ff'),transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false});
    const wings=[-1,1].map(s=>{const w=new THREE.Mesh(new THREE.CircleGeometry(.2,10),wm);w.position.set(.22*s,.1,0);w.scale.set(1,.6,1);body.add(w);return w});glow('#ffc93c',1.6,body,.7);
    return{g,body,mat,wings,fly:true}}
  const type=id==='lendir'?'lumut':'serigala',rig=creature(type);
  const tint=C(id==='lendir'?'#9fe8ff':'#ffc98a'),own=new Map();rig.g.traverse(o=>{if(!o.isMesh||!o.material.color||o.material.emissiveIntensity>1)return;if(!own.has(o.material)){const m=o.material.clone();m.color.multiply(tint);own.set(o.material,m)}o.material=own.get(o.material)});
  rig.mat=own.get(rig.mat)||rig.mat;rig.g.scale.setScalar(id==='lendir'?.55:.58);if(!rig.glb)blob(rig.g,2);
  return Object.assign(rig,{type,fake:{rig,kind:KIND[type],wind:0,strike:0,stagger:0,seed:1}});
}
function dropPet(){if(pet){scene.remove(pet.rig.g);pet=null}}
function makePet(id){dropPet();if(!id||!PETS[id])return;const rig=petRig(id);scene.add(rig.g);
  pet={id,rig,x:H.x-1.4,z:H.z+1.4,cool:1,heal:3,face:H.face};rig.g.position.set(pet.x,height(pet.x,pet.z),pet.z)}
function choosePet(id){if(id&&!PETS[id].own())return false;S.pet=id;makePet(id);persist();return true}
/* pendamping baru diumumkan sekali; yang pertama langsung ikut */
function checkPets(){
  for(const id in PETS)if(!S.pets.includes(id)&&PETS[id].own()){S.pets.push(id);const d=PETS[id];
    if(!S.pet)choosePet(id);else persist();later(S.pets.length>1?5.5:2,()=>{banner('Pendamping baru',d.name,d.say);SFX.level()})}
}
function updatePet(dt){
  checkPets();if(!pet)return;const r=pet.rig;
  let tx=H.x-Math.sin(H.face)*.7+Math.cos(H.face)*1.8,tz=H.z-Math.cos(H.face)*.7-Math.sin(H.face)*1.8,foe=null;
  pet.cool-=dt;
  if(pet.id==='anjing'){let bd=8;for(const e of enemies){if(e.dead||(e.state!=='chase'&&!e.kind.boss))continue;const d=dist(H.x,H.z,e.x,e.z);if(d<bd){bd=d;foe=e}}
    if(foe){tx=foe.x;tz=foe.z}}
  const d=dist(pet.x,pet.z,tx,tz),reach=foe?foe.kind.r+.9:.35;let speed=0;
  if(dist(pet.x,pet.z,H.x,H.z)>13){pet.x=H.x-Math.sin(H.face);pet.z=H.z-Math.cos(H.face)}
  else if(d>reach){speed=Math.min(11,d*4);const a=Math.atan2(tx-pet.x,tz-pet.z),step=Math.min(speed*dt,d-reach*.8);
    if(r.fly){pet.x+=Math.sin(a)*step;pet.z+=Math.cos(a)*step}else tryMove(pet,Math.sin(a)*step,Math.cos(a)*step,.25);pet.face=a}
  if(foe){pet.face=Math.atan2(foe.x-pet.x,foe.z-pet.z);if(dist(pet.x,pet.z,foe.x,foe.z)<reach+.4&&pet.cool<=0){pet.cool=1.6;r.fake.strike=.25;damageEnemy(foe,stat.atk*.3)}}
  if(pet.id==='lendir'&&(pet.heal-=dt)<=0){pet.heal=3;if(H.hp>0&&H.hp<stat.maxHp){const n=Math.max(1,Math.round(stat.maxHp*.02));H.hp=Math.min(stat.maxHp,H.hp+n);floatText(H.x,height(H.x,H.z)+2.4,H.z,'+'+n,'#7dffb0')}}
  const y=height(pet.x,pet.z);
  if(r.fly){r.g.position.set(pet.x,y+2.1+Math.sin(T*3)*.18,pet.z);r.wings.forEach((w,i)=>w.rotation.y=Math.sin(T*38)*.9*(i?1:-1))}
  else{r.g.position.set(pet.x,y,pet.z);r.fake.strike=Math.max(0,r.fake.strike-dt);animCreature(r.fake,T,speed>.6)}
  r.g.rotation.y=pet.face;
}
const petShots={};
function petShot(id){
  if(petShots[id])return petShots[id];const r=petRig(id);r.g.scale.setScalar(1);r.g.children.forEach(o=>{if(o.geometry===blobGeo)o.visible=false});r.g.rotation.y=.7;
  if(r.anim)r.anim(0,false,0,0,r.fake);r.g.updateMatrixWorld(true);
  const box=new THREE.Box3();r.g.traverse(o=>{if(o.isMesh&&o.geometry!==blobGeo)box.expandByObject(o)});const c=box.getCenter(new V3()),s=Math.max(...box.getSize(new V3()).toArray());
  const cam=new THREE.PerspectiveCamera(26,1,.05,100);cam.position.set(c.x,c.y+s*.5,c.z+s*2.3);cam.lookAt(c);
  return petShots[id]=renderShot(r.g,128,128,cam);
}
function petMenu(){
  const box=el('div',undefined,'gear');
  for(const id of['',...Object.keys(PETS)]){const d=PETS[id],have=!id||d.own(),b=btn('',()=>{choosePet(id);petMenu()},'kit'),pic=el('i'),txt=el('span');
    b.disabled=!have;b.setAttribute('aria-pressed',(S.pet||'')===id);if(id&&have){const img=el('img');img.alt='';img.src=petShot(id);pic.append(img)}
    txt.append(el('b',!id?'Tanpa pendamping':have?d.name:'Belum ditemukan'),el('small',!id?'Berpetualang sendiri.':have?d.desc:d.from+'.'));b.append(pic,txt);box.append(b)}
  modal('Pendamping',[box,btn('Selesai',closeModal,'main')]);
}
