/* ---------- potret tokoh ---------- */
const FACE={'Nyai Sekar':['mage',{tint:'#ffe6c8',hide:['Spellbook','1H_Wand']}],'Pak Bram':LOOK.bram,'Kirana':LOOK.kirana,'Tono':LOOK.tono,
  'Ksatria':['knight',{hide:CLASSES.ksatria.hide}],'Barbar':['barbarian',{tint:'#ffd9c2',hide:CLASSES.barbar.hide}],'Penyihir':['mage',{tint:'#ffc4cd',hide:CLASSES.penyihir.hide}],'Pemanah':['hooded',{tint:'#ffd89a',hide:CLASSES.pemanah.hide}],
  'Dimas':['rogue',{tint:'#ffd9c4',hide:WPN}],'Raja Gerhana':['warrior',{tint:'#8a62b0',eyes:'#ff4df0'}],'Patung Surya':null};
const faces={};
function portrait(name){
  const key=Object.keys(FACE).find(k=>name.startsWith(k.split(' ').pop())||name.startsWith(k));if(!key||!FACE[key])return null;
  if(key in faces)return faces[key];
  const N=192,rt=new THREE.WebGLRenderTarget(N,N,{samples:4}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,30);
  const rig=character(...FACE[key]);rig.g.scale.setScalar(1);rig.g.children.forEach(o=>{if(o.geometry===blobGeo)o.visible=false});rig.mixer.update(.2);sc.add(rig.g);rig.g.rotation.y=.32;
  sc.add(new THREE.HemisphereLight(0xfff1dc,0x2a2f55,.95));const d=new THREE.DirectionalLight(0xffdfae,.9);d.position.set(2,3,4);sc.add(d);
  rig.g.updateMatrixWorld(true);const head=rig.bone(/^head$/i),p=new V3(0,1.3,0);if(head)head.getWorldPosition(p);
  cam.position.set(0,p.y+.42,3.5);cam.lookAt(0,p.y+.36,0);
  const prev=renderer.getRenderTarget(),clear=renderer.getClearAlpha();renderer.setClearAlpha(0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam);
  const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,px);renderer.setRenderTarget(prev);renderer.setClearAlpha(clear);rt.dispose();
  const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),img=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const s=((N-1-j)*N+i)*4,o=(j*N+i)*4,a=px[s+3];for(let k=0;k<3;k++)img.data[o+k]=a?255*Math.pow(Math.min(1,px[s+k]/a),1/2.1):0;img.data[o+3]=a}
  x.putImageData(img,0,0);return faces[key]=c.toDataURL();
}

/* ---------- spanduk misi selesai ---------- */
let bannerT;
function banner(kind,name,reward){
  const b=$('banner');b.querySelector('span').textContent=kind;b.querySelector('b').textContent=name;b.querySelector('small').textContent=reward;
  b.hidden=true;void b.offsetWidth;b.hidden=false;clearTimeout(bannerT);bannerT=setTimeout(()=>b.hidden=true,3600);buzz([30,60,90]);
}

/* ---------- peta dunia ---------- */
const PLACES=[['desa',0,8.5,0],['hutan',-38,6,1],['ruin',42,5,2],['salju',0,-42,3],['gerhana',0,42,5]];
function travelBlock(){
  if(bossNow)return'Tidak bisa berpindah saat melawan penjaga.';
  if(race)return'Selesaikan dulu antaran Tono.';
  if(R.wave)return'Desa sedang diserang. Bertahanlah di sini.';
  if(R.found&&!R.home)return'Antar Dimas dengan berjalan kaki.';
  if(enemies.some(e=>!e.dead&&dist(e.x,e.z,H.x,H.z)<11))return'Ada musuh di dekatmu.';
  return'';
}
function travel(key){
  const p=PLACES.find(p=>p[0]===key);if(travelBlock()||S.main<p[3])return false;
  closeModal();H.x=p[1];H.z=p[2];collide(H,.45);camPos.set(H.x+Math.sin(camYaw)*12,12,H.z+Math.cos(camYaw)*12);look.set(H.x,1,H.z);burst(H.x,height(H.x,H.z)+1,H.z,'#ffd35a',26,5);SFX.spin();return true;
}
function openMap(){
  if(!playing||paused||cine>0)return;
  const N=480,half=110,sc=N/(half*2),c=document.createElement('canvas');c.width=c.height=N;c.className='world';
  const x=c.getContext('2d'),X=v=>(v+half)*sc;x.fillStyle='#1d4a78';x.fillRect(0,0,N,N);x.drawImage(mapBg,X(-120),X(-120),240*sc,240*sc);
  x.textAlign='center';x.font='19px Marcellus,Georgia,serif';x.lineWidth=4;x.strokeStyle='rgba(8,12,30,.85)';x.fillStyle='#fff3d6';
  for(const[k,,,m] of PLACES){const a=AREA[k],t=S.main<m?'Belum terjelajah':a.name;x.strokeText(t,X(a.x),X(a.z)-16);x.fillText(t,X(a.x),X(a.z)-16)}
  const dot=(u,v,col,r)=>{x.beginPath();x.arc(X(u),X(v),r,0,TAU);x.fillStyle=col;x.fill();x.lineWidth=3;x.strokeStyle='#0b1026';x.stroke()};
  const o=objective();if(o)dot(o.x,o.z,'#ffbf47',9);dot(H.x,H.z,'#52e3c6',8);
  c.setAttribute('role','img');c.setAttribute('aria-label','Peta Lembah Surya');
  const why=travelBlock(),row=el('div',undefined,'spots');
  for(const[k,,,m] of PLACES){const b=btn(S.main<m?'Terkunci':AREA[k].name,()=>travel(k));b.disabled=!!why||S.main<m;row.append(b)}
  modal('Lembah Surya',[c,el('p','Titik kuning: tujuanmu. Titik hijau: posisimu.','hint'),el('p',why||'Pilih tempat untuk berpindah.','hint'),row,btn('Tutup',closeModal,'main')]);
}
$('map').onclick=openMap;
addEventListener('keydown',e=>{if(e.code==='KeyM'){if(!$('modal').hidden)closeModal();else openMap()}});
