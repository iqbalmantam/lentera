
/* ================= BAB 2: LEMBAH ABU ================= */
/* wilayah terpisah di barat jauh (x = AX), dicapai lewat Gerbang Abu di desa */
const ABU_GATE={x:ABU_AT.x,z:ABU_AT.z},ABU_BACK={x:AX,z:47};
const inAbu=()=>H.x<-300&&H.x>-600;

/* ---------- makhluk ---------- */
const tinted=(type,color)=>()=>{const r=beast(type);r.mat.color.set(color);return r};
Object.assign(KIND,{
  bara:{name:'Lendir Bara',hp:150,dmg:28,spd:2.9,xp:45,gold:14,r:.6,reach:1.5,wind:.6,color:'#ff7a2a',rig:'slime',abu:true},
  serigalaabu:{name:'Serigala Abu',hp:190,dmg:33,spd:4.9,xp:55,gold:17,r:.7,reach:1.8,wind:.45,color:'#c0705a',rig:'wolf',abu:true},
  arwahbara:{name:'Arwah Bara',hp:200,dmg:35,spd:3.4,xp:65,gold:19,r:.6,reach:6,wind:.85,color:'#ff8a3a',rig:'ghost',ranged:true,abu:true,
    make:()=>character('smage',{tint:'#ffb48a',eyes:'#ffd35a'})},
  arang:{name:'Prajurit Arang',hp:290,dmg:40,spd:3.7,xp:80,gold:23,r:.65,reach:1.9,wind:.55,color:'#ff5a2a',rig:'knight',abu:true,
    make:()=>character('warrior',{tint:'#6a5350',eyes:'#ff6a1f',scale:1.08,weapon:'1H_Axe',weaponTint:'#ffb08a'})},
  lahar:{name:'Golem Lahar',hp:7000,dmg:48,spd:2.4,xp:450,gold:220,r:1.7,reach:3.8,wind:1.05,color:'#ff6a1f',rig:'golem',boss:true,stage:8,
    make:tinted('lahar','#ff9a70'),special(e,low){hazard(e.x,e.z,8,1.3,44,'#ff6a1f');for(let i=0;i<(low?7:4);i++)hazard(H.x+(i?rr(-8,8):0),H.z+(i?rr(-8,8):0),2.3,1.5+i*.1,34,'#ffb13b')}},
  panglima:{name:'Panglima Arang',hp:9500,dmg:54,spd:3.6,xp:600,gold:300,r:1.6,reach:4,wind:.9,color:'#ff3a2a',rig:'king',boss:true,stage:9,
    make:()=>character('warrior',{tint:'#7a4038',eyes:'#ffd35a',scale:2,weapon:'2H_Axe',weaponTint:'#ffa070',weaponGlow:'#8a2a0a'}),
    special(e,low){const a=Math.atan2(H.x-e.x,H.z-e.z),lines=low?[-.5,0,.5]:[0];for(const off of lines)for(let i=1;i<=6;i++)hazard(e.x+Math.sin(a+off)*i*2.5,e.z+Math.cos(a+off)*i*2.5,1.7,.75+i*.09,42,'#ff3a2a');
      if(low&&enemies.length<6){spawn('arang',e.x+4,e.z,{tag:'quest',aggro:40});spawn('arang',e.x-4,e.z,{tag:'quest',aggro:40})}}},
  ratuabu:{name:'Ratu Abu',hp:11000,dmg:50,spd:3.3,xp:1100,gold:600,r:1.3,reach:9,wind:.95,color:'#ff9a3a',rig:'queen',boss:true,ranged:true,stage:10,final:true,
    make:()=>character('mage',{tint:'#e88a70',scale:3.1,hide:['Spellbook','1H_Wand']}),
    special(e,low){const m=Math.floor(Math.random()*3);
      if(m===0){const n=low?20:13;for(let i=0;i<n;i++)shoot(e.x,e.z,i/n*TAU+T*2,low?10:8,'#ff9a3a',30,false,.32)}
      else if(m===1){for(let i=0;i<(low?11:7);i++)hazard(H.x+(i?rr(-9,9):0),H.z+(i?rr(-9,9):0),2.5,1+i*.12,40,'#ff5a1f')}
      else{hazard(e.x,e.z,8.5,1.35,46,'#ff9a3a');if(low&&enemies.length<6){spawn('bara',e.x+5,e.z,{tag:'quest',aggro:40});spawn('arwahbara',e.x-5,e.z,{tag:'quest',aggro:40})}}}}
});
Object.assign(EPITHET,{lahar:'Jantung Tungku',panglima:'Tangan Kanan sang Ratu',ratuabu:'Yang Menanti di Bawah Gerhana'});

/* ---------- daratan ---------- */
(()=>{
  const N=96,R0=64,geo=new THREE.PlaneGeometry(R0*2,R0*2,N,N).rotateX(-Math.PI/2),p=geo.attributes.position,col=new Float32Array(p.count*3),
    ash=C('#6d5a5c'),rock=C('#382c35'),hot=C('#a8421f'),c=C('#000000');
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)+AX,z=p.getZ(i);const d=Math.hypot(x-AX,z);if(d>R0){const k=R0/d;x=AX+(x-AX)*k;z*=k}
    const h=d>59?-3.5:height(x,z);p.setXYZ(i,x-AX,h,z);
    c.copy(ash).lerp(rock,smooth(.38,.66,fbm(x*.07,z*.07)));
    for(const l of LAVA)c.lerp(hot,1-smooth(l[2],l[2]+3.2,dist(x,z,l[0],l[1])));
    c.convertSRGBToLinear();col.set([c.r,c.g,c.b],i*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}));ground.position.x=AX;ground.receiveShadow=true;scene.add(ground);
  const sea=new THREE.Mesh(new THREE.CircleGeometry(140,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:C('#2a0d0a'),emissive:C('#8a2408'),emissiveIntensity:.7,roughness:.5}));sea.position.set(AX,-2.6,0);scene.add(sea);
})();
const lavaMat=emissive('#ff5a14',1.35);
for(const[x,z,r] of LAVA){
  const pool=new THREE.Mesh(new THREE.CircleGeometry(r,28).rotateX(-Math.PI/2),lavaMat);pool.position.set(x,.09,z);scene.add(pool);
  const g=glow('#ff7a2a',r*2.4,scene,.45);g.position.set(x,.8,z);
  const rocks=[];for(let i=0;i<Math.round(r*3.2);i++){const a=i/Math.round(r*3.2)*TAU,s=.35+hash(i+x,z)*.4;rocks.push(P(ICO(s),'#2c222b',x+Math.cos(a)*(r+.2),s*.35,z+Math.sin(a)*(r+.2),{j:.5,ry:a}))}
  mesh(rocks);
}
/* tiang basal dan pecahan obsidian: penanda arah sekaligus penghalang */
(()=>{const parts=[],shards=[];
  const spots=[[-30,32],[30,36],[-48,-18],[46,14],[-36,-36],[-10,-20],[12,-8],[-20,30],[40,-36],[22,10],[-46,20],[2,22],[-12,48],[16,46]];
  spots.forEach(([dx,dz],i)=>{const x=AX+dx,z=dz;for(let j=0;j<4;j++){const h=1.2+hash(i,j)*2.6,a=j*1.9,px=x+Math.cos(a)*.7*(j>0),pz=z+Math.sin(a)*.7*(j>0);parts.push(P(CYL(.42,.55,h,6),j%2?'#2b2029':'#3b2d36',px,h/2,pz))}
    shards.push(P(new THREE.OctahedronGeometry(.34),'#1b1024',x+1.1,.5,z+.4,{s:[.7,1.9,.7],rz:.3}));solid(x,z,1.2)});
  /* benteng arang */
  for(let i=0;i<22;i++){const a=i/22*TAU;if(Math.abs(Math.atan2(Math.sin(a-2.36),Math.cos(a-2.36)))<.55)continue;const x=AX+30+Math.cos(a)*11,z=-24+Math.sin(a)*11;
    parts.push(P(BOX(2.6,2.6,.9),'#3a2a30',x,1.3,z,{ry:-a+Math.PI/2}),P(BOX(.7,.6,.95),'#4a363c',x,2.85,z,{ry:-a+Math.PI/2}));solid(x,z,1.35)}
  /* kawah sang ratu */
  for(let i=0;i<14;i++){const a=i/14*TAU;if(Math.abs(Math.atan2(Math.sin(a-1.57),Math.cos(a-1.57)))<.6)continue;const x=AX+Math.cos(a)*13,z=-42+Math.sin(a)*13;
    parts.push(P(CONE(.9,4.4,5),'#2a1d28',x,2.2,z,{rz:Math.cos(a)*-.22,rx:Math.sin(a)*.22}));solid(x,z,1)}
  mesh(parts);mesh(shards);
})();
for(const[x,z] of[[AX,-42],[AX+30,-24]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(6,.14,6,48),emissive('#ff5a1f',1.8));ring.rotation.x=Math.PI/2;ring.position.set(x,.12,z);scene.add(ring)}
/* kemah Wira */
(()=>{const x=AX-7,z=37;mesh([P(CONE(1.8,2,4),'#7a4a3a',x-3,1,z-1,{ry:.79}),P(CYL(.12,.12,1.1,6),'#4a2f22',x+2,.15,z+1,{rz:1.5,ry:.6}),P(CYL(.12,.12,1.1,6),'#4a2f22',x+2,.15,z+1,{rz:1.5,ry:-.8})]);solid(x-3,z-1,1.7);
  const f=new THREE.Mesh(CONE(.34,.75,7),emissive('#ff9a2a',3));f.position.set(x+2,.5,z+1);scene.add(f);glow('#ffb13b',3.2,f,.75);solid(x+2,z+1,.5)})();

/* tungku */
const FORGES=[[AX-28,12,'Barat'],[AX+28,10,'Timur'],[AX,-4,'Tengah']].map(([x,z,n])=>{
  mesh([P(CYL(1,1.25,.9,8),'#43333a',x,.45,z),P(CYL(.75,.75,.25,8),'#241a20',x,1,z),P(BOX(.35,1.5,.35),'#5a4248',x-1.15,.75,z),P(BOX(.35,1.5,.35),'#5a4248',x+1.15,.75,z)]);
  const f=new THREE.Mesh(CONE(.55,1.3,8),emissive('#7fe0ff',2.6));f.position.set(x,1.7,z);f.visible=false;scene.add(f);glow('#7fe0ff',4,f,.8);solid(x,z,1.25);return{x,z,n,f}});

/* ---------- gerbang, warga, kemah musuh ---------- */
const abuGate=portal(ABU_GATE.x,ABU_GATE.z,'#ff6a2a');scene.add(abuGate);abuGate.visible=false;
/* lengkung obsidian dan api: penanda gerbang yang terlihat dari jauh */
mesh([-1,1].flatMap(s=>[P(CYL(.3,.44,3,6),'#2f2230',s*1.55,1.5,0),P(CYL(.5,.55,.3,6),'#4a363c',s*1.55,.15,0),P(new THREE.OctahedronGeometry(.3),'#1b1024',s*1.1,3.5,0,{s:[.7,1.7,.7],rz:s*.75})]).concat(P(BOX(3.5,.36,.62),'#3b2d36',0,3.12,0)),vmat,abuGate);
for(const s of[-1,1]){const f=new THREE.Mesh(CONE(.24,.7,7),emissive('#ff7a1f',2.8));f.position.set(s*1.55,3.66,0);abuGate.add(f);glow('#ff8a2a',1.9,f,.75)}
const abuVeil=glow('#ff5a1f',3.4,abuGate,.55);abuVeil.position.y=1.6;
const abuBack=portal(ABU_BACK.x,ABU_BACK.z,'#52e3c6');scene.add(abuBack);
LOOK.wira=['knight',{tint:'#d9b9a0',hide:CLASSES.ksatria.hide}];FACE.Wira=LOOK.wira;
const wira=npc('wira','Wira, penjaga terakhir',AX-4,35.5);
CAMPS.push(...[['bara',-22,24,4],['bara',22,22,4],['bara',8,14,3],['serigalaabu',-36,-2,3],['serigalaabu',36,2,3],['arwahbara',-20,-12,3],['arwahbara',12,-20,2],['arang',30,-22,2],['arang',-8,-30,2]]
  .map(([type,dx,z,n])=>({type,x:AX+dx,z,n,tag:'abu'+dx+'_'+z,wait:0})));
CHESTS.push([AX-44,-12],[AX+38,28]);

/* ---------- cerita ---------- */
const abuAt=target=>()=>inAbu()?target():ABU_GATE;
const nextForge=()=>FORGES.filter((f,i)=>!((R.lit||0)>>i&1)).sort((a,b)=>dist(H.x,H.z,a.x,a.z)-dist(H.x,H.z,b.x,b.z))[0];
const litCount=()=>FORGES.filter((f,i)=>(R.lit||0)>>i&1).length;
const hunt=type=>enemies.find(e=>!e.dead&&e.type===type)||CAMPS.find(c=>c.type===type);
MAIN.push(
 {t:'Langit yang Retak',d:'Bicara dengan Nyai Sekar tentang retakan merah di langit.',at:()=>inAbu()?ABU_BACK:sekar,reward:[150,100]},
 {t:'Jejak di Abu',reward:[350,180],d:()=>inAbu()?`Kalahkan Lendir Bara (${R.n||0}/8).`:'Masuki Gerbang Abu di dekat desa.',at:abuAt(()=>hunt('bara'))},
 {t:'Tiga Tungku',reward:[500,220],d:()=>R.boss?'Kalahkan Golem Lahar di tengah lembah.':R.act!==undefined?'Pertahankan tungku! Habisi penyerangnya.':`Nyalakan tungku di Lembah Abu (${litCount()}/3).`,
  at:abuAt(()=>R.boss?{x:AX,z:8}:R.act!==undefined?FORGES[R.act]:nextForge())},
 {t:'Benteng Arang',reward:[650,300],d:()=>R.boss?'Kalahkan Panglima Arang di benteng tenggara.':`Rebut serpihan obsidian dari musuh Lembah Abu (${R.n||0}/6).`,
  at:abuAt(()=>R.boss?{x:AX+30,z:-24}:hunt('arang')||hunt('bara'))},
 {t:'Ratu Abu',reward:[1100,600],d:'Hadapi Ratu Abu di kawah selatan lembah.',at:abuAt(()=>({x:AX,z:-42}))}
);
Object.assign(SIDE,{
  bunga:{t:'Bunga di Tengah Abu',need:5,d:s=>`Petik bunga bara di Lembah Abu (${s.n}/5).`,at:s=>s.n>=5?wira:items.find(i=>i.tag==='bloom')||wira},
  buru:{t:'Buruan Arang',need:6,d:s=>`Kalahkan Prajurit Arang (${s.n}/6).`,at:s=>s.n>=6?wira:hunt('arang')||wira}
});
const BLOOMS=[[-30,18],[-40,-14],[26,30],[44,-4],[-14,-34]].map(([x,z])=>[AX+x,z]);
const bloomParts=[P(CYL(.04,.06,.5,5),'#5a3a30',0,.25,0),P(ICO(.22,0),'#ffb13b',0,.56,0,{s:[1,.7,1]}),...[0,1,2,3,4].map(i=>P(CONE(.1,.34,4),'#ff5a2a',Math.cos(i*1.256)*.25,.52,Math.sin(i*1.256)*.25,{rz:Math.cos(i*1.256)*-1.35,rx:Math.sin(i*1.256)*1.35}))];
function abuItems(){clearTag('bloom');const s=S.side.bunga;if(s&&s.state===1)BLOOMS.slice(s.n).forEach(([x,z])=>item('bloom',x,z,bloomParts,'#ff8a3a',{auto:true,pick:it=>{const s=S.side.bunga;if(s&&s.state===1&&s.n<5){s.n++;floatText(it.x,height(it.x,it.z)+1.6,it.z,'Bunga '+s.n,'#ffffff')}}}))}

function abuSetup(){
  const p=S.prog&&S.prog.main===S.main?S.prog:null;
  if(p&&S.main>=7){R.n=p.n;R.boss=p.boss;R.lit=p.lit}
  if(S.main===8&&litCount()===3)R.boss=true;
  delete R.act;
}
function abuKill(e){
  const q=S.side.buru;if(q&&q.state===1&&e.type==='arang')q.n=Math.min(6,q.n+1);
  if(!e.kind.abu||R.won)return;
  if(S.main===7&&e.type==='bara'){R.n=(R.n||0)+1;if(R.n>=8){R.won=true;later(.9,completeMain)}else persist()}
  if(S.main===9&&!R.boss){R.n=(R.n||0)+1;if(R.n>=6){R.boss=true;toast('Benteng Arang terbuka. Panglimanya menunggu.',4000)}persist()}
}
function lightForge(i){
  R.act=i;FORGES[i].f.visible=true;SFX.boom();toast('Tungku '+FORGES[i].n+' menyala. Pertahankan!');
  const f=FORGES[i],set=[['bara','bara','bara','serigalaabu'],['serigalaabu','serigalaabu','arwahbara','bara'],['arang','arwahbara','bara','bara']][Math.min(2,litCount())];
  set.forEach((t,j)=>{const a=j/set.length*TAU+i;spawn(t,f.x+Math.cos(a)*7,f.z+Math.sin(a)*7,{tag:'quest',aggro:30})});
}
function abuStory(){
  abuGate.visible=S.main>=7;
  if(abuGate.visible&&!abuGate.userData.solid){abuGate.userData.solid=true;for(const s of[-1,1])solid(ABU_GATE.x+s*1.55,ABU_GATE.z,.42)}
  FORGES.forEach((f,i)=>f.f.visible=S.main>8||(S.main===8&&(!!((R.lit||0)>>i&1)||R.act===i)));
  if(!inAbu()||R.won)return;
  const m=S.main,none=t=>!enemies.some(e=>e.type===t);
  if(m===8){
    if(R.act!==undefined&&!enemies.some(e=>e.tag==='quest'&&!e.dead)){R.lit=(R.lit||0)|1<<R.act;delete R.act;SFX.quest();
      if(litCount()===3){R.boss=true;toast('Lahar bergolak di tengah lembah...',4000)}else toast('Tungku menyala ('+litCount()+'/3).');persist()}
    if(R.boss&&none('lahar')&&dist(H.x,H.z,AX,8)<22)bossSpawn('lahar',AX,10);
  }
  if(m===9&&R.boss&&none('panglima')&&dist(H.x,H.z,AX+30,-24)<12)bossSpawn('panglima',AX+30,-27);
  if(m===10&&none('ratuabu')&&!R.met&&dist(H.x,H.z,AX,-36)<9){R.met=true;
    talk('Ratu Abu',['Kalian menyebutnya Raja Gerhana. Dia penjagaku... penjaraku.','Sang Pemadam memenjarakan kami satu per satu, lalu membisikkan dendam. Aku hanya ingin semuanya padam.','Terima kasih sudah membunuhnya, Penjaga. Sekarang lenteramu akan jadi abu.'],[['Tidak selama aku berdiri',()=>bossSpawn('ratuabu',AX,-45)]])}
}
FACE['Ratu Abu']=['mage',{tint:'#e88a70'}];
function abuEnding(){
  S.done2=true;persist();
  modal('Abu Menjadi Fajar',[el('p','Ratu Abu runtuh menjadi debu hangat. Retakan di langit menutup, dan bunga mulai tumbuh di Lembah Abu.'),el('p','Dari abunya kamu memungut serpihan cap kedua. Dua serpihan menyatu dan berdenyut ke barat, ke tempat orang-orang mati.'),
    el('p',`Kamu mencapai level ${S.lvl}. Misi sampingan selesai ${Object.values(S.side).filter(s=>s.state===2).length} dari ${Object.keys(SIDE).length}. Peti ditemukan ${S.chests.length} dari ${CHESTS.length}.`),
    btn('Lanjut menjelajah',closeModal,'main')]);
}
function abuTravel(to){
  const back=to==='desa';H.x=back?ABU_GATE.x:ABU_BACK.x;H.z=(back?ABU_GATE.z:ABU_BACK.z)+(back?2.6:-3);H.face=Math.PI;camYaw=0;
  camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z);if(pet){pet.x=H.x+1;pet.z=H.z+1}shots.forEach(s=>s.life=0);hazards.forEach(h=>h.dmg=0);
  clearEnemies('quest');delete R.act;SFX.spin();persist();
  if(!back)banner('Bab 2','Lembah Abu','Tanah yang lama tersembunyi di balik gerhana');
}
function abuNear(){
  if(!inAbu()){if(S.main>=7&&dist(H.x,H.z,ABU_GATE.x,ABU_GATE.z)<3)return{label:'Masuk Lembah Abu',fn:()=>{const why=gateBlock();why?toast(why):abuTravel('abu')}};return null}
  if(dist(H.x,H.z,ABU_BACK.x,ABU_BACK.z)<3)return{label:'Kembali ke desa',fn:()=>{bossNow?toast('Tidak bisa pergi saat melawan penjaga.'):abuTravel('desa')}};
  if(S.main===8&&!R.boss&&R.act===undefined){const i=FORGES.findIndex((f,i)=>!((R.lit||0)>>i&1)&&dist(H.x,H.z,f.x,f.z)<3.2);if(i>=0)return{label:'Nyalakan tungku',fn:()=>lightForge(i)}}
  return null;
}
function abuTalk(n){
  if(n===sekar){
    if(S.main===6){talk(n.name,['Kamu lihat retakan itu? Raja Gerhana ternyata bukan sumbernya. Dia menahan sesuatu di bawah tanah.','Serpihan cap itu... aku mengenalnya. Itu cap Sang Pemadam, sosok yang dulu memadamkan lentera-lentera tua. Dia mencuri Tiga Bara lewat tangan rajamu.','Di balik retakan ada Lembah Abu. Aku bisa membuka gerbangnya, tapi hanya Penjaga yang sanggup masuk.','Carilah Wira. Dia penjaga terakhir lembah itu.'],[['Buka gerbangnya',completeMain]]);return true}
    if(S.main>6){talk(n.name,[S.main>10?'Langit sudah utuh. Beristirahatlah, Penjaga.':'Gerbang Abu menyala di dekat desa. Siapkan ramuanmu sebelum masuk.']);return true}
  }
  if(n===wira){
    const b=S.side.bunga,h=S.side.buru;
    if(b&&b.state===1&&b.n>=5)talk(n.name,['Bunga bara! Ibuku dulu meramunya jadi obat. Ambillah.'],[['Terima hadiah',()=>turnIn('bunga',250,160,()=>S.pots+=4)]]);
    else if(h&&h.state===1&&h.n>=6)talk(n.name,['Enam prajurit arang tumbang. Teman-temanku bisa tenang sekarang.'],[['Terima hadiah',()=>turnIn('buru',300,220)]]);
    else{const c=[['Belanja',shop]];if(!b)c.push(['Misi: bunga bara',()=>{accept('bunga');abuItems()}]);if(!h)c.push(['Misi: prajurit arang',()=>accept('buru')]);c.push(['Pamit']);
      talk(n.name,[S.main>10?'Lihat, ada rumput tumbuh di dekat kemahku.':S.main===7?'Kamu dari lembah seberang? Syukurlah. Lendir Bara terus menggerogoti jalan. Bersihkan delapan ekor.':S.main===8?'Tiga tungku lama bisa melemahkan lahar. Nyalakan, lalu pertahankan apinya.':S.main===9?'Panglima Arang mengunci bentengnya. Serpihan obsidian dari anak buahnya bisa membukanya.':'Sang Ratu ada di kawah selatan. Jangan berdiri di lingkaran yang menyala.'],c)}
    return true;
  }
  return false;
}
function abuMarks(){
  const s=S.side,ready=(id,n)=>s[id]&&s[id].state===1&&s[id].n>=n;
  if(S.main===6)setMark(sekar,'!');
  setMark(wira,ready('bunga',5)||ready('buru',6)?'?':!s.bunga||!s.buru?'!':null);
}
/* peta kecil di Lembah Abu */
function abuMap(c,dot){
  c.fillStyle='#4a3a40';c.beginPath();c.arc(AX,0,59,0,TAU);c.fill();
  for(const[x,z,r] of LAVA)dot(x,z,'#ff6a1f',r);
  dot(ABU_BACK.x,ABU_BACK.z,'#52e3c6',2);if(S.main===8)FORGES.forEach((f,i)=>dot(f.x,f.z,(R.lit||0)>>i&1?'#7fe0ff':'#c9b7a8',1.8));
}

/* judul disusun ulang setelah daftar misi lengkap */
if(!playing)offerContinue();
