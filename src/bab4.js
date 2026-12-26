/* ================= BAB 4: DATARAN BADAI DAN MENARA PETIR ================= */
const BADAI_GATE={x:MX-36,z:-6},BADAI_BACK={x:BX,z:47},STORM_RING={x:BX,z:16},TOWER_Z=-52;
const inB4=()=>H.x<=-1400;

/* ---------- gear baru ---------- */
Object.assign(SHIELDS,{kilat:{name:'Perisai Kilat',desc:'Luka -36%. Jangkauan -0,2 m. Penyerang dekat terkena balasan.',guard:.36,rng:-.2,reflect:1.1,mesh:'Rectangle_Shield',tint:'#d6e8ff',glow:'#4fa8ff',from:'Kalahkan Panglima Petir',stage:21}});
Object.assign(WEAPONS,{guntur:{name:'Tempaan Guntur',desc:'Serang +115%. Jangkauan +1,4 m. Kritis +16%, sedot darah 5%.',atk:1.15,rng:1.4,crit:.16,steal:.05,tint:'#dcecff',glow:'#2f8aff',power:2.4,fx:'#7fc4ff',big:true,from:'Kalahkan Raja Badai',stage:23}});
Object.assign(AURAS,{petir:{name:'Petir Biru',c:'#7fc4ff',open:()=>S.main>=22,hint:'Kalahkan Panglima Petir'}});
BADGES.push(['bab4','Penakluk Badai','Selesaikan Bab 4',()=>S.main>=24],['rod','Penangkal Petir','Aktifkan tiga penangkal petir',()=>S.main>=21]);

/* ---------- makhluk ---------- */
Object.assign(KIND,{
  rohpetir:{name:'Roh Petir',hp:300,dmg:54,spd:3.6,xp:105,gold:30,r:.6,reach:8,wind:.8,color:'#7fd0ff',rig:'ghost',ranged:true,make:()=>character('smage',{tint:'#7fd0ff',eyes:'#ffffff'})},
  ksatriabadai:{name:'Ksatria Badai',hp:470,dmg:62,spd:4.1,xp:120,gold:34,r:.7,reach:2,wind:.55,color:'#9fc4ff',rig:'knight',make:()=>character('warrior',{tint:'#9fc4ff',eyes:'#ffffff',weapon:'1H_Sword',weaponTint:'#dff0ff',weaponGlow:'#2f8aff'})},
  serigalakilat:{name:'Serigala Kilat',hp:360,dmg:58,spd:6.2,xp:112,gold:32,r:.7,reach:1.8,wind:.35,color:'#8fd0ff',rig:'wolf'},
  golemtegangan:{name:'Golem Tegangan',hp:680,dmg:72,spd:2.8,xp:150,gold:44,r:.9,reach:2.4,wind:.8,color:'#b8c6dc',rig:'knight',make:()=>character('warrior',{tint:'#b8c6dc',eyes:'#7fd0ff',scale:1.4,weapon:'1H_Axe',weaponTint:'#cfe0ff',weaponGlow:'#2f8aff'})},
  panglimapetir:{name:'Panglima Petir',hp:17500,dmg:64,spd:3.6,xp:1700,gold:900,r:1.6,reach:4.4,wind:.85,color:'#9fc4ff',rig:'king',boss:true,stage:21,
    make:()=>character('warrior',{tint:'#c8dcff',eyes:'#ffffff',scale:2.3,weapon:'2H_Sword',weaponTint:'#e8f4ff',weaponGlow:'#2f8aff'}),
    special(e,low){const m=Math.floor(Math.random()*3);
      if(m===0){for(let i=0;i<(low?10:6);i++)hazard(H.x+(i?rr(-8,8):0),H.z+(i?rr(-8,8):0),2.2,1.1+i*.1,48,'#7fc4ff')}
      else if(m===1){const a=Math.atan2(H.x-e.x,H.z-e.z),lines=low?[-.5,0,.5]:[0];for(const off of lines)for(let i=1;i<=7;i++)hazard(e.x+Math.sin(a+off)*i*2.5,e.z+Math.cos(a+off)*i*2.5,1.7,.7+i*.08,50,'#bfe0ff')}
      else{hazard(e.x,e.z,7.8,1.25,54,'#7fc4ff');if(low&&enemies.length<7){spawn('rohpetir',e.x+4,e.z,{tag:'quest',aggro:40});spawn('ksatriabadai',e.x-4,e.z,{tag:'quest',aggro:40})}}}},
  rajabadai:{name:'Raja Badai',hp:21000,dmg:68,spd:3.5,xp:2600,gold:1500,r:1.5,reach:5,wind:.9,color:'#cfe4ff',rig:'king',boss:true,final:true,stage:23,
    make:()=>character('warrior',{tint:'#dcecff',eyes:'#7fc4ff',scale:2.9,weapon:'2H_Sword',weaponTint:'#ffffff',weaponGlow:'#4fa8ff'}),
    special(e,low){const m=Math.floor(Math.random()*4);
      if(m===0){const n=low?20:14;for(let i=0;i<n;i++)shoot(e.x,e.z,i/n*TAU+T*2,low?11:9,'#7fc4ff',38,false,.34)}
      else if(m===1){for(let i=0;i<(low?14:8);i++)hazard(H.x+(i?rr(-10,10):0),H.z+(i?rr(-10,10):0),2.5,1+i*.1,50,'#9fd4ff')}
      else if(m===2){const a=Math.atan2(H.x-e.x,H.z-e.z);for(const off of[-.4,0,.4])for(let i=1;i<=7;i++)hazard(e.x+Math.sin(a+off)*i*2.6,e.z+Math.cos(a+off)*i*2.6,1.7,.7+i*.08,52,'#ffffff')}
      else{hazard(e.x,e.z,9,1.35,58,'#7fc4ff');if(low&&enemies.length<8){spawn('golemtegangan',e.x+5,e.z,{tag:'quest',aggro:40});spawn('serigalakilat',e.x-5,e.z,{tag:'quest',aggro:40});spawn('rohpetir',e.x,e.z+5,{tag:'quest',aggro:40})}}}}
});
Object.assign(EPITHET,{panglimapetir:'Pengawal Menara yang Tak Pernah Basah',rajabadai:'Raja di Atas Awan'});
FACE['Panglima Petir']=['warrior',{tint:'#c8dcff'}];FACE['Raja Badai']=['warrior',{tint:'#dcecff'}];

/* ---------- daratan ---------- */
b3Ground(BX,64,'#59647c','#3a4358','#8493b0',[],'#0a0e18');
const RODS=[[BX-30,12,'Barat'],[BX+30,8,'Timur'],[BX,-8,'Tengah']].map(([x,z,n])=>{const y=groundY(x,z);
  mesh([P(CYL(.9,1.1,.8,7),'#3b4455',x,y+.4,z),P(CYL(.12,.16,5.2,5),'#7d8ca6',x,y+3.2,z),P(CONE(.2,.7,4),'#7d8ca6',x,y+6.1,z)]);
  const f=new THREE.Mesh(new THREE.OctahedronGeometry(.5),emissive('#7fc4ff',3));f.position.set(x,y+6.9,z);f.scale.set(.8,1.6,.8);f.visible=false;scene.add(f);glow('#7fc4ff',5,f,.8);solid(x,z,1);return{x,z,n,f}});
(()=>{const parts=[];
  /* tiang batu runcing */
  for(let i=0;i<34;i++){const a=hash(i,41)*TAU,r=9+hash(i,42)*46,x=BX+Math.cos(a)*r,z=Math.sin(a)*r;
    if(dist(x,z,BX,-38)<17||dist(x,z,BADAI_BACK.x,BADAI_BACK.z)<8||dist(x,z,STORM_RING.x,STORM_RING.z)<11||RODS.some(q=>dist(x,z,q.x,q.z)<6)||Math.hypot(x-BX,z-TOWER_Z)<14)continue;
    const y=groundY(x,z),h=2.4+hash(i,43)*4.8;parts.push(P(CONE(.7+hash(i,44)*.7,h,5),i%3?'#3a4354':'#4b566b',x,y+h/2,z,{rz:(hash(i,45)-.5)*.25}));solid(x,z,.7)}
  /* pilar runtuh */
  for(let i=0;i<16;i++){const a=hash(i,51)*TAU,r=12+hash(i,52)*40,x=BX+Math.cos(a)*r,z=Math.sin(a)*r;
    if(dist(x,z,BX,-38)<17||dist(x,z,BADAI_BACK.x,BADAI_BACK.z)<8||dist(x,z,STORM_RING.x,STORM_RING.z)<11||RODS.some(q=>dist(x,z,q.x,q.z)<6)||Math.hypot(x-BX,z-TOWER_Z)<14)continue;
    const y=groundY(x,z),h=1.4+hash(i,53)*3.2;parts.push(P(CYL(.45,.55,h,6),'#6b7790',x,y+h/2,z),P(BOX(1.1,.22,1.1),'#808ca6',x,y+h+.1,z));solid(x,z,.55)}
  /* Menara Petir */
  const x=BX,z=TOWER_Z;
  parts.push(P(CYL(7.5,9,3,10),'#3b4455',x,1.5,z),P(CYL(5.2,6.4,9,10),'#4b566b',x,7.5,z),P(CYL(4,5,8,10),'#566178',x,16,z),P(CYL(2.6,3.4,7,8),'#6b7790',x,23.5,z),P(CONE(2.6,5,8),'#7d8ca6',x,29.5,z),P(BOX(4,4.4,.6),'#080d16',x,2.2,z+8.6));
  for(const s of[-1,1])parts.push(P(CYL(.5,.6,6,6),'#8896b0',x+s*6,3,z+7),P(CYL(.7,.7,.4,6),'#a7b4cc',x+s*6,6.1,z+7));
  mesh(parts);for(let i=-3;i<=3;i++)solid(x+i*2.8,z+3,2.6);
  const door=new THREE.Mesh(new THREE.PlaneGeometry(3.4,4),emissive('#4fa8ff',1.3));door.position.set(x,2.2,z+8.95);scene.add(door);const g=glow('#7fc4ff',7,scene,.45);g.position.set(x,2.4,z+10);FLK.push({m:door.material,base:1.3,g,gb:.45,ph:2});
  const cr=new THREE.Mesh(new THREE.OctahedronGeometry(1.4),emissive('#7fc4ff',3));cr.position.set(x,33,z);cr.scale.set(.8,1.8,.8);scene.add(cr);glow('#9fd4ff',14,cr,.7);mistFloaters.push({g:cr,y:33,ph:3});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.6,1.6,60,10,1,true),new THREE.MeshBasicMaterial({color:C('#7fc4ff'),transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(x,60,z);scene.add(beam);
  /* lingkaran arena bos dan lingkaran Mata Badai */
  const r1=new THREE.Mesh(new THREE.TorusGeometry(10,.13,6,56),emissive('#7fc4ff',1.8));r1.rotation.x=Math.PI/2;r1.position.set(BX,.14,-38);scene.add(r1);
  const r2=new THREE.Mesh(new THREE.TorusGeometry(9,.14,6,56),emissive('#9fd4ff',1.6));r2.rotation.x=Math.PI/2;r2.position.set(STORM_RING.x,.14,STORM_RING.z);scene.add(r2);
  const r3=new THREE.Mesh(new THREE.TorusGeometry(5.5,.1,6,40),emissive('#4fa8ff',1.5));r3.rotation.x=Math.PI/2;r3.position.set(STORM_RING.x,.16,STORM_RING.z);scene.add(r3);mistFloaters.push({spin:r3});
})();
const badaiGate=portal(BADAI_GATE.x,BADAI_GATE.z,'#7fc4ff');scene.add(badaiGate);badaiGate.visible=false;
mesh([-1,1].flatMap(s=>[P(CYL(.28,.36,3.2,6),'#3b4455',s*1.55,1.6,0),P(CONE(.34,.7,4),'#7d8ca6',s*1.55,3.55,0)]).concat(P(BOX(3.5,.3,.5),'#4b566b',0,3.2,0)),vmat,badaiGate);
glow('#7fc4ff',5,badaiGate,.6).position.y=1.6;
const badaiBack=portal(BADAI_BACK.x,BADAI_BACK.z,'#52e3c6');scene.add(badaiBack);

/* ---------- warga dan kemah musuh ---------- */
LOOK.bayu=['warrior',{tint:'#cfe0ff'}];FACE.Bayu=LOOK.bayu;
const bayu=npc('bayu','Bayu, penjaga menara',BX+5,41);
const K4=(type,dx,z,n)=>({type,x:BX+dx,z,n,tag:type+dx+'_'+z,wait:0});
CAMPS.push(K4('rohpetir',-30,28,4),K4('rohpetir',30,24,4),K4('rohpetir',0,2,3),K4('ksatriabadai',-34,-8,3),K4('ksatriabadai',34,-12,3),
  K4('serigalakilat',-16,24,3),K4('serigalakilat',18,-20,3),K4('golemtegangan',-28,-26,2),K4('golemtegangan',26,-28,2),K4('golemtegangan',0,30,2));
CHESTS.push([BX-42,-12],[BX+40,26],[BX+4,-26]);

/* ---------- cerita ---------- */
const badaiAt=target=>()=>inB4()?target():inMistis()?BADAI_GATE:inKubur()?MIST_GATE:KUBUR_GATE;
const nextRod=()=>RODS.filter((f,i)=>!((R.lit||0)>>i&1)).sort((a,b)=>dist(H.x,H.z,a.x,a.z)-dist(H.x,H.z,b.x,b.z))[0];
const rodCount=()=>RODS.filter((f,i)=>(R.lit||0)>>i&1).length;
MAIN.push(
 {t:'Gemuruh di Barat',d:'Bicara dengan Nyai Sekar. Langit di barat gemuruh tanpa awan.',at:()=>inB4()?BADAI_BACK:inB3()?(inKubur()?KUBUR_BACK:MIST_BACK):sekar,reward:[1000,500]},
 {t:'Dataran Petir',reward:[1300,650],d:()=>inB4()?`Kalahkan Roh Petir (${R.n||0}/8).`:'Masuki Gerbang Badai di barat Area Mistis.',at:badaiAt(()=>hunt('rohpetir'))},
 {t:'Tiga Penangkal',reward:[1500,750],d:()=>R.act!==undefined?'Pertahankan penangkal! Habisi yang datang.':`Aktifkan penangkal petir (${rodCount()}/3).`,at:badaiAt(()=>R.act!==undefined?RODS[R.act]:nextRod())},
 {t:'Panglima Petir',reward:[1900,1100],d:'Hadapi Panglima Petir di kaki Menara Petir.',at:badaiAt(()=>({x:BX,z:-32}))},
 {t:'Mata Badai',reward:[2000,1200],d:()=>`Bertahan di lingkaran petir (${Math.min(60,Math.floor(R.t||0))}/60 detik).`,at:badaiAt(()=>STORM_RING)},
 {t:'Raja Badai',reward:[2600,1800],d:'Hadapi Raja Badai di puncak lapangan Menara Petir.',at:badaiAt(()=>({x:BX,z:-34}))}
);
Object.assign(SIDE,{
  golemburu:{t:'Golem yang Mengamuk',need:6,d:s=>`Kalahkan Golem Tegangan (${s.n}/6).`,at:s=>s.n>=6?bayu:hunt('golemtegangan')||bayu},
  kristalbadai:{t:'Kristal Badai',need:4,d:s=>`Kumpulkan kristal badai di Dataran Badai (${s.n}/4).`,at:s=>s.n>=4?bayu:items.find(i=>i.tag==='kristal')||bayu}
});
const KRISTAL=[[-36,26],[34,30],[-40,-16],[38,-20]].map(([x,z])=>[BX+x,z]);
const kristalParts=[P(new THREE.OctahedronGeometry(.32),'#7fc4ff',0,.6,0,{s:[.7,1.7,.7]}),P(new THREE.OctahedronGeometry(.2),'#e8f4ff',.22,.42,.1,{s:[.7,1.5,.7],rz:.4})];
function b4Items(){clearTag('kristal');
  const s=S.side.kristalbadai;if(s&&s.state===1)KRISTAL.slice(s.n).forEach(([x,z])=>item('kristal',x,z,kristalParts,'#7fc4ff',{auto:true,pick:pickSide('kristalbadai',4,'#7fc4ff','Kristal')}))}
function b4Setup(){
  const p=S.prog&&S.prog.main===S.main?S.prog:null;
  if(p&&S.main>=18){R.n=p.n;R.lit=p.lit}
  delete R.act;b4Items();
}
function b4Kill(e){
  const q=S.side.golemburu;if(q&&q.state===1&&e.type==='golemtegangan')q.n=Math.min(6,q.n+1);
  if(R.won)return;
  if(S.main===19&&e.type==='rohpetir'){R.n=(R.n||0)+1;if(R.n>=8){R.won=true;later(.9,completeMain)}else persist()}
}
function lightRod(i){
  R.act=i;RODS[i].f.visible=true;SFX.boom();toast('Penangkal '+RODS[i].n+' menyala. Petir menyambar sekitar!');
  const f=RODS[i],set=[['rohpetir','rohpetir','ksatriabadai','serigalakilat'],['ksatriabadai','ksatriabadai','rohpetir','golemtegangan'],['golemtegangan','ksatriabadai','rohpetir','rohpetir','serigalakilat']][Math.min(2,rodCount())];
  set.forEach((t,j)=>{const a=j/set.length*TAU+i;spawn(t,f.x+Math.cos(a)*7,f.z+Math.sin(a)*7,{tag:'quest',aggro:30})});
}
/* kilat: kilatan layar, sambaran di kejauhan, guruh menyusul */
const stormFlash=document.createElement('div');stormFlash.id='petirkilat';stormFlash.setAttribute('aria-hidden','true');
stormFlash.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:#d6e8ff';document.body.append(stormFlash);
const boltGeo4=new THREE.BufferGeometry(),boltPos4=new Float32Array(14*3);boltGeo4.setAttribute('position',new THREE.BufferAttribute(boltPos4,3));
const boltMesh=new THREE.Line(boltGeo4,new THREE.LineBasicMaterial({color:0xcfe8ff,transparent:true,opacity:1,depthTest:false,fog:false}));boltMesh.frustumCulled=false;boltMesh.visible=false;boltMesh.renderOrder=8;scene.add(boltMesh);
let stormT=8,boltT4=0;
function stormStrike(){
  const a=rnd()*TAU,d=rr(16,34),bx=H.x+Math.cos(a)*d,bz=H.z+Math.sin(a)*d;let px=bx,pz=bz;
  for(let i=0;i<14;i++){const k=i/13;boltPos4[i*3]=px+(rnd()-.5)*2.4*(1-k);boltPos4[i*3+1]=38*(1-k)+height(bx,bz)*k;boltPos4[i*3+2]=pz+(rnd()-.5)*2.4*(1-k)}
  boltGeo4.attributes.position.needsUpdate=true;boltMesh.visible=true;boltT4=.22;
  if(!calmMotion){stormFlash.style.transition='opacity .04s';stormFlash.style.opacity=.5;setTimeout(()=>{stormFlash.style.transition='opacity .5s';stormFlash.style.opacity=0},70)}
  later(rr(.3,1.4),()=>{if(!inB4())return;hiss(1.4,.14,260+Math.random()*300);tone(48,1.8,'sawtooth',.13,0,.6,.9)});
}
function b4Story(dt=.016){
  badaiGate.visible=S.main>=19;if(badaiGate.visible&&!badaiGate.userData.solid){badaiGate.userData.solid=true;for(const s of[-1,1])solid(BADAI_GATE.x+s*1.55,BADAI_GATE.z,.42)}
  RODS.forEach((f,i)=>f.f.visible=S.main>20||(S.main===20&&(!!((R.lit||0)>>i&1)||R.act===i)));
  if(boltT4>0){boltT4-=dt;boltMesh.material.opacity=Math.max(0,boltT4/.22);if(boltT4<=0)boltMesh.visible=false}
  if(!inB4()){if(stormFlash.style.opacity!=='0'&&!calmMotion)stormFlash.style.opacity=0;return}
  for(const f of mistFloaters){if(f.spin)f.spin.rotation.z+=dt*.5;else if(f.g.position)f.g.position.y=f.y+Math.sin(T*.8+f.ph)*.6}
  for(const f of FLK){const k=.8+Math.sin(T*9+f.ph)*.1+(Math.random()<.02?-.35:0);f.m.emissiveIntensity=f.base*k;f.g.material.opacity=f.gb*k}
  if(!Dun){stormT-=dt;if(stormT<=0){stormT=rr(7,15);stormStrike()}}
  if(R.won)return;
  const m=S.main,none=t=>!enemies.some(e=>e.type===t);
  if(m===20){
    if(R.act!==undefined&&!enemies.some(e=>e.tag==='quest'&&!e.dead)){R.lit=(R.lit||0)|1<<R.act;delete R.act;SFX.quest();
      if(rodCount()===3){R.won=true;toast('Menara Petir menyala. Panglima turun menyambutmu...',4200);later(1.4,completeMain)}else toast('Penangkal aktif ('+rodCount()+'/3).');persist()}
  }
  if(m===21&&none('panglimapetir')&&!R.met&&dist(H.x,H.z,BX,-30)<14){R.met=true;
    talk('Panglima Petir',['Menara ini tidak menerima tamu yang belum ditempa petir.','Buktikan kau lebih dari sekadar lentera kecil, Penjaga.'],[['Aku siap',()=>bossSpawn('panglimapetir',BX,-39)]])}
  if(m===22){
    const inRing=dist(H.x,H.z,STORM_RING.x,STORM_RING.z)<9;R.w=(R.w||0)+dt;
    if(inRing&&!bossNow){R.t=(R.t||0)+dt;
      if(R.w>16&&enemies.filter(e=>e.tag==='quest'&&!e.dead).length<5){R.w=0;
        const set=R.t<25?['rohpetir','serigalakilat','ksatriabadai']:R.t<45?['golemtegangan','ksatriabadai','rohpetir','serigalakilat']:['golemtegangan','golemtegangan','ksatriabadai','rohpetir'];
        set.forEach((t,j)=>{const a=j/set.length*TAU+R.t;const x=STORM_RING.x+Math.cos(a)*14,z=STORM_RING.z+Math.sin(a)*14;if(walkable(x,z))spawn(t,x,z,{tag:'quest',aggro:34})});SFX.boom()}
      if(R.t>=60){R.won=true;clearEnemies('quest');toast('Mata badai berlalu. Langit terbuka.',3800);later(.9,completeMain)}}
  }
  if(m===23&&none('rajabadai')&&!R.met&&dist(H.x,H.z,BX,-30)<14){R.met=true;
    talk('Raja Badai',['Semua awan tunduk padaku. Semua petir lahir dari tanganku.','Sang Pemadam sudah menunggu di atas awan. Aku hanya gerbangnya.','Lentera kecilmu hanya akan jadi percikan terakhir.'],[['Kita lihat siapa yang padam',()=>bossSpawn('rajabadai',BX,-40)]])}
}
function badaiEnding(){
  S.done4=true;persist();
  modal('Langit yang Terbuka',[el('p','Raja Badai pecah menjadi cahaya biru. Awan di atas dataran terbelah, dan untuk pertama kalinya sejak lama, bintang terlihat dari Menara Petir.'),el('p','Serpihan keempat menyatu. Cap lentera padam itu utuh dan menunjuk ke utara, ke Puncak Sunyi di balik badai, tempat Sang Pemadam menunggu. Itu kisah untuk lain waktu. Untuk sekarang, Lembah Surya aman dan Lentera Agung menyala.'),
    el('p',`Kamu mencapai level ${S.lvl}. Misi sampingan selesai ${Object.values(S.side).filter(s=>s.state===2).length} dari ${Object.keys(SIDE).length}. Peti ditemukan ${S.chests.length} dari ${CHESTS.length}.`),
    btn('Lanjut menjelajah',closeModal,'main')]);
}
function b4Travel(to){
  const spots={badai:[BADAI_BACK.x,BADAI_BACK.z-3],mistis:[BADAI_GATE.x,BADAI_GATE.z+3.2]}[to];
  H.x=spots[0];H.z=spots[1];H.face=Math.PI;camYaw=0;
  camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z);if(pet){pet.x=H.x+1;pet.z=H.z+1}shots.forEach(s=>s.life=0);hazards.forEach(h=>h.dmg=0);
  clearEnemies('quest');delete R.act;SFX.spin();stormT=6;persist();
  if(to==='badai')banner('Bab 4','Dataran Badai','Petir yang tak pernah padam');
}
function b4Near(){
  if(!inB4()){if(S.main>=19&&inMistis()&&dist(H.x,H.z,BADAI_GATE.x,BADAI_GATE.z)<4.2)return{label:'Masuk Dataran Badai',fn:()=>{const why=gateBlock();why?toast(why):b4Travel('badai')}};return null}
  if(dist(H.x,H.z,BADAI_BACK.x,BADAI_BACK.z)<4.2)return{label:'Kembali ke Area Mistis',fn:()=>{bossNow?toast('Tidak bisa pergi saat melawan penjaga.'):b4Travel('mistis')}};
  if(S.main===20&&R.act===undefined){const i=RODS.findIndex((f,i)=>!((R.lit||0)>>i&1)&&dist(H.x,H.z,f.x,f.z)<3.2);if(i>=0)return{label:'Aktifkan penangkal',fn:()=>lightRod(i)}}
  return null;
}
function b4Talk(n){
  if(n===sekar&&S.main===18){
    talk(n.name,['Langit di barat gemuruh, padahal tidak ada awan. Aku merasakannya sampai ke tulang.','Tiga serpihan cap itu berdenyut ke sana. Satu lagi, dan kita tahu di mana Sang Pemadam bersembunyi.','Di balik Area Mistis ada dataran yang tak pernah berhenti disambar petir. Aku bukakan gerbangnya.','Bawa ramuan sebanyak mungkin. Di sana, yang bersinar bukan lentera.'],[['Buka gerbangnya',completeMain]]);return true}
  if(n===sekar&&S.main>18&&S.main<24){talk(n.name,['Gerbang Badai ada di barat Area Mistis. Jangan berdiri dekat logam saat petir menyambar.']);return true}
  if(n===bayu){
    const g=S.side.golemburu,k=S.side.kristalbadai;
    if(g&&g.state===1&&g.n>=6)talk(n.name,['Golem-golem itu akhirnya diam. Menara ini jadi sedikit lebih aman.'],[['Terima hadiah',()=>turnIn('golemburu',450,300)]]);
    else if(k&&k.state===1&&k.n>=4)talk(n.name,['Kristal ini menyimpan petir yang tenang. Terima kasih.'],[['Terima hadiah',()=>turnIn('kristalbadai',420,280,()=>S.pots+=3)]]);
    else{const c=[['Belanja',shop]];if(!g)c.push(['Misi: golem mengamuk',()=>accept('golemburu')]);if(!k)c.push(['Misi: kristal badai',()=>{accept('kristalbadai');b4Items()}]);c.push(['Pamit']);
      talk(n.name,[S.main>23?'Malam ini langit cerah. Aku hampir lupa bentuk bintang.':'Aku menjaga menara ini sejak petir pertama jatuh. Belum pernah ada yang masuk dan keluar utuh.','Jangan berdiri di tempat terbuka terlalu lama.'],c)}
    return true}
  return false;
}
function b4Marks(){
  const s=S.side,ready=(id,n)=>s[id]&&s[id].state===1&&s[id].n>=n;
  if(S.main===18)setMark(sekar,'!');
  setMark(bayu,ready('golemburu',6)||ready('kristalbadai',4)?'?':!s.golemburu||!s.kristalbadai?'!':null);
}
function b4Map(c,dot){
  c.fillStyle='#2b3342';c.beginPath();c.arc(BX,0,57,0,TAU);c.fill();dot(BADAI_BACK.x,BADAI_BACK.z,'#52e3c6',2);dot(BX,TOWER_Z,'#7fc4ff',3);
  if(S.main===20)RODS.forEach((f,i)=>dot(f.x,f.z,(R.lit||0)>>i&1?'#7fc4ff':'#c9b7a8',1.8));
  if(S.main===22)dot(STORM_RING.x,STORM_RING.z,'#9fd4ff',2.4);
}
