/* ---------- potret tokoh ---------- */
const FACE={'Nyai Sekar':['mage',{tint:'#ffe6c8',hide:['Spellbook','1H_Wand']}],'Pak Bram':LOOK.bram,'Kirana':LOOK.kirana,'Tono':LOOK.tono,
  'Ksatria':['knight',{hide:CLASSES.ksatria.hide}],'Barbar':['barbarian',{tint:'#ffd9c2',hide:CLASSES.barbar.hide}],'Penyihir':['mage',{tint:'#ffc4cd',hide:CLASSES.penyihir.hide}],'Pemanah':['hooded',{tint:'#ffd89a',hide:CLASSES.pemanah.hide}],
  'Dimas':['rogue',{tint:'#ffd9c4',hide:WPN}],'Raja Gerhana':['warrior',{tint:'#8a62b0',eyes:'#ff4df0'}],'Patung Surya':null};
const faces={};
function portrait(name){
  const key=Object.keys(FACE).find(k=>name.startsWith(k.split(' ').pop())||name.startsWith(k));if(!key||!FACE[key])return null;
  if(key in faces)return faces[key];
  const rig=character(...FACE[key]);rig.g.scale.setScalar(1);rig.g.children.forEach(o=>{if(o.geometry===blobGeo)o.visible=false});rig.mixer.update(.2);rig.g.rotation.y=.32;
  rig.g.updateMatrixWorld(true);const head=rig.bone(/^head$/i),p=new V3(0,1.3,0);if(head)head.getWorldPosition(p);
  const cam=new THREE.PerspectiveCamera(26,1,.1,30);cam.position.set(0,p.y+.42,3.5);cam.lookAt(0,p.y+.36,0);
  return faces[key]=renderShot(rig.g,192,192,cam);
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
  if(Dun)return'Tidak bisa berpindah dari bawah tanah.';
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

/* ---------- pasang di layar utama (hanya tersedia di versi situs) ---------- */
const canInstall=()=>!!window.PWA&&!PWA.standalone&&!PWA.done;
function installApp(){
  if(PWA.ready){PWA.install();return}
  const steps=PWA.ios?['Buka halaman ini di Safari.','Tekan tombol Bagikan (kotak dengan panah ke atas).','Pilih "Tambah ke Layar Utama", lalu Tambah.']:['Buka menu peramban (tombol titik tiga).','Pilih "Instal aplikasi" atau "Tambahkan ke layar utama".'];
  const list=el('ol');steps.forEach(t=>list.append(el('li',t)));
  const wasOpen=!paused;modal('Pasang di layar utama',[el('p','Game terbuka layar penuh dan tetap bisa dimainkan tanpa internet.'),list,btn('Mengerti',()=>{closeModal();if(!wasOpen&&playing)paused=false},'main')]);
}
if(window.PWA){const b=btn('Pasang di layar utama',installApp,'install');$('title').querySelector('.row').append(b);const sync=()=>b.hidden=!canInstall();PWA.onchange=sync;sync()}
