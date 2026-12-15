/* ---------- perlengkapan: senjata dan perisai ---------- */
/* kepemilikan diturunkan dari peti yang sudah dibuka dan bos yang sudah kalah, jadi simpanan lama ikut mendapatkannya */
const WEAPONS={
  '':{name:'Senjata bawaan',desc:'Senjata awalmu.',atk:0},
  besi:{name:'Tempaan Besi',desc:'Serang +8%.',atk:.08,tint:'#eaf2ff',glow:'#2a3550',power:1,from:'Peti di ujung Hutan Kabut',chest:1},
  akar:{name:'Tempaan Akar',desc:'Serang +15%. Jangkauan +0,3 m. Menyedot 3% luka jadi darah.',atk:.15,rng:.3,steal:.03,tint:'#c9ffb8',glow:'#2fbf3a',power:1.2,fx:'#7dff6a',from:'Kalahkan Ratu Akar',stage:1},
  surya:{name:'Tempaan Surya',desc:'Serang +28%. Jangkauan +0,5 m. Kritis +10%.',atk:.28,rng:.5,crit:.1,tint:'#ffe7a8',glow:'#e89a10',power:1.3,fx:'#ffc22e',big:true,from:'Kalahkan Penjaga Batu',stage:2},
  embun:{name:'Tempaan Embun',desc:'Serang +40%. Jangkauan +0,6 m. Musuh biasa melambat.',atk:.4,rng:.6,slow:2,tint:'#d4f4ff',glow:'#1f9fe0',power:1.4,fx:'#7fdcff',big:true,from:'Kalahkan Ratu Salju',stage:3},
  gerhana:{name:'Tempaan Gerhana',desc:'Serang +55%. Jangkauan +0,8 m. Kritis +8%, sedot darah 2%.',atk:.55,rng:.8,crit:.08,steal:.02,tint:'#e6c8ff',glow:'#8a1fd0',power:1.7,fx:'#c46bff',big:true,from:'Kalahkan Raja Gerhana',stage:5},
  abu:{name:'Tempaan Fajar Abu',desc:'Serang +75%. Jangkauan +1 m. Kritis +12%, sedot darah 3%.',atk:.75,rng:1,crit:.12,steal:.03,tint:'#ffd0b0',glow:'#ff4a12',power:1.8,fx:'#ff7a2a',big:true,from:'Kalahkan Ratu Abu',stage:10}
};
const SHIELDS={
  '':{name:'Tanpa perisai tambahan',desc:'Tampilan bawaan pahlawan.'},
  bundar:{name:'Perisai Bundar',desc:'Luka diterima -8%.',guard:.08,mesh:'Round_Shield',from:'Peti di barat laut desa',chest:0},
  duri:{name:'Perisai Duri',desc:'Luka -10%. Jangkauan -0,2 m. Penyerang dekat terkena balasan.',guard:.1,rng:-.2,reflect:.6,mesh:'Spike_Shield',from:'Peti di Tanah Gerhana barat',chest:4},
  lencana:{name:'Lencana Surya',desc:'Luka -12%. Jurus pulih 10% lebih cepat.',guard:.12,cdr:.1,mesh:'Badge_Shield',tint:'#ffe7a8',glow:'#a86a08',from:'Peti di Reruntuhan Surya',chest:3},
  menara:{name:'Perisai Menara',desc:'Luka -22%. Jangkauan -0,3 m. Gerak 6% lebih lambat.',guard:.22,rng:-.3,slow:.06,mesh:'Rectangle_Shield',from:'Peti di Puncak Beku',chest:5},
  arang:{name:'Perisai Arang',desc:'Luka -28%. Jangkauan -0,2 m. Penyerang dekat terkena balasan.',guard:.28,rng:-.2,reflect:.8,mesh:'Spike_Shield',tint:'#ffb090',glow:'#c0320a',from:'Kalahkan Golem Lahar',stage:8}
};
const weapon=()=>WEAPONS[S.wpn]||WEAPONS[''],shield=()=>SHIELDS[S.shd]||SHIELDS[''];
const ownsGear=(T,id)=>{if(!id)return true;const d=T[id];return d.chest!==undefined?S.chests.includes(d.chest):d.stage===5?!!S.done:S.main>d.stage};
/* bentuk senjata tiap kelas */
const ARMS={ksatria:{src:'knight',base:'1H_Sword',big:'2H_Sword'},barbar:{src:'barbarian',base:'2H_Axe'},penyihir:{src:'mage',base:'2H_Staff'},pemanah:{src:'hooded',base:'1H_Crossbow',big:'2H_Crossbow'}};
const armName=(cls,w)=>w.big&&ARMS[cls].big||ARMS[cls].base;
function armHide(cls,hide){const a=ARMS[cls],use=armName(cls,weapon());return use===a.base?hide:hide.filter(h=>h!==use).concat(a.base)}
const gearMat=(map,d)=>new THREE.MeshStandardMaterial({map,color:C(d.tint||'#ffffff'),emissive:C(d.glow||'#000000'),emissiveIntensity:(d.power||1)*.42,roughness:.45,metalness:.2});
const localBlade=m=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,s=b.getSize(new V3()),c=b.getCenter(new V3()),ax=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';
  const far=Math.abs(b.max[ax])>Math.abs(b.min[ax])?b.max[ax]:b.min[ax],a=c.clone(),t=c.clone();a[ax]=far*.3;t[ax]=far;return{mesh:m,a,t}};
function dress(r,cls){
  const w=weapon(),m=r.parts[armName(cls,w)];
  if(m&&S.wpn){m.material=gearMat(m.material.map,w);
    if(w.fx){const b=localBlade(m),s=new V3();r.g.updateMatrixWorld(true);m.getWorldScale(s);
      const g=glow(w.fx,.75,m,.32);g.position.copy(b.t).multiplyScalar(.85);g.scale.divideScalar(s.x||1)}}
  const d=shield();if(!d.mesh)return;
  for(const n in r.parts)if(/Shield/.test(n))r.parts[n].visible=false;
  let p=r.parts[d.mesh];
  if(p)p.visible=true;
  else{const src=ASSETS.chars.knight.scene.getObjectByName(d.mesh),hand=r.bone(/handslot.?l$/i);if(!src||!hand)return;
    p=src.clone();p.visible=true;denorm(p.geometry);p.castShadow=true;p.frustumCulled=false;hand.add(p);r.parts[d.mesh]=p}
  p.material=gearMat(src0(d.mesh).material.map,d);
}
const src0=name=>ASSETS.chars.knight.scene.getObjectByName(name);
/* potret sebuah objek ke gambar */
function renderShot(obj,w,h,cam){
  const rt=new THREE.WebGLRenderTarget(w,h,{samples:4}),sc=new THREE.Scene();sc.add(obj);
  sc.add(new THREE.HemisphereLight(0xfff1dc,0x2a2f55,.95));const d=new THREE.DirectionalLight(0xffdfae,.9);d.position.set(2,3,4);sc.add(d);
  const prev=renderer.getRenderTarget(),clear=renderer.getClearAlpha();renderer.setClearAlpha(0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam);
  const px=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,px);renderer.setRenderTarget(prev);renderer.setClearAlpha(clear);rt.dispose();
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),img=x.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const s=((h-1-j)*w+i)*4,o=(j*w+i)*4,a=px[s+3];for(let k=0;k<3;k++)img.data[o+k]=a?255*Math.pow(Math.min(1,px[s+k]/a),1/2.1):0;img.data[o+3]=a}
  x.putImageData(img,0,0);return c.toDataURL();
}
const thumbs={};
function gearThumb(srcKey,name,d,tilt){
  const key=name+'|'+(d.tint||'')+(d.glow||'');if(thumbs[key])return thumbs[key];
  const src=ASSETS.chars[srcKey].scene.getObjectByName(name);if(!src)return'';
  const m=src.clone();m.visible=true;denorm(m.geometry);m.material=gearMat(src.material.map,d);m.position.set(0,0,0);m.rotation.set(0,0,0);
  const inner=new THREE.Group(),g=new THREE.Group();inner.add(m);g.add(inner);
  const box=new THREE.Box3().setFromObject(inner),c=box.getCenter(new V3()),s=box.getSize(new V3());m.position.sub(c);
  inner.rotation.y=tilt?.5:s.x<s.z?Math.PI/2-.35:-.35;g.rotation.z=tilt?-.75:0;
  const size=Math.max(s.x,s.y,s.z),cam=new THREE.PerspectiveCamera(26,1,.01,100);cam.position.set(0,0,size*(tilt?2.2:2.5));cam.lookAt(0,0,0);
  return thumbs[key]=renderShot(g,128,128,cam);
}
function heroShot(){
  const r=makeHero(S.cls);r.g.scale.setScalar(1);r.g.children.forEach(o=>{if(o.geometry===blobGeo)o.visible=false});r.mixer.update(.2);r.g.rotation.y=.2;
  const cam=new THREE.PerspectiveCamera(28,.8,.1,30);cam.position.set(0,1.45,4.7);cam.lookAt(0,1.06,0);
  return renderShot(r.g,256,320,cam);
}
