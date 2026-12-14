/* ---------- karakter beranimasi ---------- */
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const blobGeo=new THREE.PlaneGeometry(1,1);blobGeo.rotateX(-Math.PI/2);
const blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false});
function blob(parent,size){const m=new THREE.Mesh(blobGeo,blobMat);m.scale.setScalar(size);m.position.y=.06;m.renderOrder=-1;parent.add(m);return m}
const SCALE=.84;
const fused={};
function fuse(model,key,mat){
  const list=[];model.traverse(n=>{if(n.isSkinnedMesh&&n.visible&&n.material===mat)list.push(n)});
  const a0=list[0];if(!a0)return;
  const same=list.filter(n=>n.parent===a0.parent&&n.bindMatrix.equals(a0.bindMatrix)&&n.matrix.equals(a0.matrix)&&n.skeleton.bones.length===a0.skeleton.bones.length&&n.skeleton.bones.every((b,i)=>b===a0.skeleton.bones[i]));
  if(same.length<2)return;
  let geo=fused[key];
  if(!geo){geo=new THREE.BufferGeometry();const total=same.reduce((s,n)=>s+(n.geometry.index?n.geometry.index.count:n.geometry.attributes.position.count),0);
    for(const[name,size,T] of[['position',3,Float32Array],['normal',3,Float32Array],['uv',2,Float32Array],['skinIndex',4,Uint16Array],['skinWeight',4,Float32Array]]){
      const out=new T(total*size);let o=0;
      const v=new V3(),M=new THREE.Matrix4(),nm=new THREE.Matrix3();
      for(const n of same){/* tiap bagian punya skala dekompresi sendiri: samakan ke ruang bagian pertama */
        M.copy(a0.bindMatrix).invert().multiply(a0.skeleton.boneInverses[0].clone().invert()).multiply(n.skeleton.boneInverses[0]).multiply(n.bindMatrix);nm.getNormalMatrix(M);const start=o;
        const g=n.geometry,a=g.attributes[name],ix=g.index,cnt=ix?ix.count:g.attributes.position.count,inter=a.isInterleavedBufferAttribute,src=inter?a.data.array:a.array,stride=inter?a.data.stride:a.itemSize,off=a.offset||0;
        const max=!a.normalized?1:src instanceof Int8Array?127:src instanceof Uint8Array?255:src instanceof Int16Array?32767:src instanceof Uint16Array?65535:1;
        for(let i=0;i<cnt;i++){const q=ix?ix.getX(i):i;for(let k=0;k<size;k++)out[o++]=src[q*stride+off+k]/max}
        if(name==='position'||name==='normal')for(let i=start;i<o;i+=3){v.fromArray(out,i);if(name==='position')v.applyMatrix4(M);else v.applyMatrix3(nm).normalize();v.toArray(out,i)}}
      geo.setAttribute(name,new THREE.BufferAttribute(out,size))}
    fused[key]=geo}
  const m=new THREE.SkinnedMesh(geo,mat);m.name='badan';m.castShadow=true;m.frustumCulled=false;m.position.copy(a0.position);m.quaternion.copy(a0.quaternion);m.scale.copy(a0.scale);m.bind(a0.skeleton,a0.bindMatrix);
  a0.parent.add(m);for(const n of same)n.parent.remove(n);
}
/* animasi sama untuk satu jenis kerangka: hanya disimpan di satu karakter */
const ANIM_DARI={mage:'knight',barbarian:'knight',hooded:'rogue',warrior:'minion',smage:'minion',srogue:'minion'};
function character(key,o={}){
  const src=ASSETS.chars[key],model=THREE.SkeletonUtils.clone(src.scene),g=new THREE.Group(),body=new THREE.Group();g.add(body);body.add(model);
  let mat=null;const hide=o.hide||[],parts={};
  model.traverse(n=>{
    if(!n.isMesh)return;parts[n.name]=n;n.frustumCulled=false;n.castShadow=true;n.receiveShadow=false;denorm(n.geometry);
    if(/Eyes/i.test(n.name)){n.material=emissive(o.eyes||'#7dfff0',2.4);return}
    if(!mat){mat=new THREE.MeshStandardMaterial({map:n.material.map,color:new THREE.Color(o.tint||'#ffffff'),roughness:.72,metalness:.05,skinning:undefined,emissive:new THREE.Color(0,0,0)});mat.onBeforeCompile=rimShader}
    n.material=mat});
  for(const n in parts)if(hide.some(h=>n.startsWith(h)))parts[n].visible=false;
  fuse(model,key+'|'+hide.join(),mat);
  const mixer=new THREE.AnimationMixer(model),actions={};for(const c of ASSETS.chars[ANIM_DARI[key]||key].animations)actions[c.name]=mixer.clipAction(c);
  g.scale.setScalar((o.scale||1));model.scale.setScalar(SCALE);blob(g,1.5);
  const bone=re=>{let f=null;model.traverse(n=>{if(!f&&re.test(n.name))f=n});return f};
  const rig={glb:true,g,body,model,mat,mixer,actions,parts,bone,base:null,one:null,armR:new THREE.Object3D(),lastAtk:null};
  if(o.blade&&parts[o.blade]){const m=parts[o.blade];m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,s=b.getSize(new V3()),c=b.getCenter(new V3()),ax=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';
    const far=Math.abs(b.max[ax])>Math.abs(b.min[ax])?b.max[ax]:b.min[ax],a=c.clone(),t=c.clone();a[ax]=far*.3;t[ax]=far;rig.blade={mesh:m,a,t}}
  if(o.lantern){const hips=bone(/^hips$/i);if(hips){const l=new THREE.Group();l.position.set(.42,0,.12);hips.add(l);
    mesh([P(BOX(.2,.04,.2),'#ffd35a',0,.14,0),P(BOX(.2,.04,.2),'#ffd35a',0,-.14,0),P(CONE(.15,.12,4),'#ffd35a',0,.22,0,{ry:.785})],new THREE.MeshStandardMaterial({color:0xc9952c,metalness:.4,roughness:.4}),l);
    l.add(new THREE.Mesh(BOX(.13,.23,.13),emissive('#ffb545',2.6)));glow('#ffb545',1,l,.6)}}
  if(o.weapon){const hand=bone(/handslot.?r$/i),w=ASSETS.chars.knight.scene.getObjectByName(o.weapon);if(hand&&w){const c=w.clone();c.visible=true;denorm(c.geometry);c.material=new THREE.MeshStandardMaterial({map:w.material.map,color:C(o.weaponTint||'#ffffff'),emissive:C(o.weaponGlow||'#000000'),emissiveIntensity:1.4});c.castShadow=true;c.frustumCulled=false;hand.add(c)}}
  playBase(rig,'Idle',1);mixer.update(Math.random()*2);return rig;
}
/* siluet: hanya tampak pada bagian tubuh yang terhalang benda lain */
const xrayMat=new THREE.MeshBasicMaterial({color:0xffd27a,opacity:.5,depthWrite:false,depthFunc:THREE.GreaterDepth,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
xrayMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.z+=.8;gl_Position=projectionMatrix*mvPosition;')};
function xray(rig){
  const list=[];rig.model.traverse(n=>{if(n.isMesh&&n.visible)list.push(n)});
  for(const n of list){n.renderOrder=2;let m;
    if(n.isSkinnedMesh){m=new THREE.SkinnedMesh(n.geometry,xrayMat);m.position.copy(n.position);m.quaternion.copy(n.quaternion);m.scale.copy(n.scale);n.parent.add(m);m.bind(n.skeleton,n.bindMatrix)}
    else{m=new THREE.Mesh(n.geometry,xrayMat);n.add(m)}
    m.renderOrder=1;m.frustumCulled=false}
}
function playBase(r,name,speed){
  const a=r.actions[name]||r.actions.Idle;a.timeScale=speed;
  if(r.base===a)return;const prev=r.base;r.base=a;a.reset().setEffectiveWeight(1).play();if(prev&&!r.one)prev.crossFadeTo(a,.18,false);else if(r.one)a.setEffectiveWeight(0);
}
/* animasi sekali jalan; dur = lama yang diinginkan (detik) */
function playOne(r,name,dur,hold){
  const a=r.actions[name];if(!a)return;const prev=r.one?r.one.a:r.base;
  a.reset();a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=a.getClip().duration/dur;a.setEffectiveWeight(1).play();
  if(prev&&prev!==a)prev.crossFadeTo(a,.08,false);r.one={a,left:hold?1e9:dur*.92};
}
function tickRig(r,dt){
  if(r.one&&(r.one.left-=dt)<=0){const a=r.one.a;r.one=null;r.base.enabled=true;r.base.reset().setEffectiveWeight(1).play();a.crossFadeTo(r.base,.15,false)}
  if(r.g.visible)r.mixer.update(dt);/* yang tak terlihat tidak perlu dianimasikan */
}
function moveAnim(r,speed){
  if(speed<.3)playBase(r,'Idle',1);else if(speed<3.6)playBase(r,'Walking_A',Math.max(.8,speed/2.2));else playBase(r,'Running_A',speed/6.2);
}
