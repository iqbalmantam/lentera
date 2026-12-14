/* ---------- ruang bawah tanah acak ---------- */
const DX=400,CELL_D=1.5,GATE={x:-15.5,z:7.8};
let Dun=null,Run=null;/* Run: satu percobaan, dari masuk sampai keluar */
/* berkah hanya berlaku selama percobaan */
const BOONS={api:['Bara Amarah','+20% kekuatan serang'],baja:['Kulit Batu','+20% darah maksimum'],kilat:['Kaki Angin','+12% kecepatan lari'],tajam:['Mata Tajam','+15% peluang kritis'],
  fokus:['Napas Tenang','Jeda jurus 20% lebih singkat'],vampir:['Haus Cahaya','Pulihkan darah saat memukul'],tabib:['Air Suci','Pulihkan 50% darah dan +2 ramuan'],harta:['Kantong Dalam','+40% koin dari musuh']};
const boon=k=>Run&&Run.boons[k]||0;
/* aturan harian: sama untuk semua pemain pada tanggal yang sama */
const RULES=[{name:'Kilat',note:'Musuh bergerak lebih cepat.',spd:1.25,gold:1.3},{name:'Gerombolan',note:'Musuh lebih banyak tetapi lebih rapuh.',extra:1,hp:.75},
  {name:'Raksasa',note:'Musuh lebih sedikit, besar, dan tebal.',extra:-1,hp:1.6,size:1.3},{name:'Buas',note:'Pukulan musuh lebih sakit, koinnya berlipat.',dmg:1.3,gold:1.6}];
const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
function seeded(text){let a=2166136261;for(const c of text)a=Math.imul(a^c.charCodeAt(0),16777619);
  return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ruleOf=date=>RULES[Math.floor(seeded('aturan '+date)()*RULES.length)];
const dunRng=(what,floor)=>Run&&Run.daily?seeded(Run.date+' '+what+' '+floor):Math.random;
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const dailyNow=()=>S.daily&&S.daily.date===today()?S.daily:null;
const dunCell=(x,z)=>!!Dun&&Dun.cells.has(Math.floor((x-DX)/CELL_D)+','+Math.floor(z/CELL_D));
/* dipakai walkable(): badan butuh ruang, jadi periksa empat sisinya */
function dunOK(x,z){const m=.4;return dunCell(x-m,z-m)&&dunCell(x+m,z-m)&&dunCell(x-m,z+m)&&dunCell(x+m,z+m)}
(function gate(){
  const y=height(GATE.x,GATE.z),m=linMesh([P(CYL(1.5,1.7,.3,12),'#6b6f86',GATE.x,y+.12,GATE.z),P(CYL(1.1,1.1,.06,12),'#120c22',GATE.x,y+.29,GATE.z),
    P(BOX(.45,2.2,.45),'#8d93a6',GATE.x-1.25,y+1.2,GATE.z),P(BOX(.45,2.2,.45),'#8d93a6',GATE.x+1.25,y+1.2,GATE.z),P(BOX(3.1,.45,.55),'#a9afc0',GATE.x,y+2.5,GATE.z),P(new THREE.OctahedronGeometry(.28),'#b46cff',GATE.x,y+3,GATE.z)]);
  scene.add(m);const g=glow('#b46cff',2.8,scene,.55);g.position.set(GATE.x,y+.9,GATE.z);solid(GATE.x-1.25,GATE.z,.35);solid(GATE.x+1.25,GATE.z,.35);
})();
/* denah: jalan acak pada petak 3x3, tiap petak satu ruangan */
function dunLayout(rng=Math.random){
  const S3=18,rooms=[],links=[],at=new Map(),want=5+Math.floor(rng()*3);
  const add=(i,j)=>{const w=9+Math.floor(rng()*4)*1.5,d=9+Math.floor(rng()*4)*1.5,r={i,j,x:DX+i*S3,z:j*S3,w,d};at.set(i+','+j,r);rooms.push(r);return r};
  add(Math.floor(rng()*3),Math.floor(rng()*3));
  while(rooms.length<want){const from=rooms[rng()<.65?rooms.length-1:Math.floor(rng()*rooms.length)];
    const next=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[from.i+a,from.j+b]).filter(([i,j])=>i>=0&&j>=0&&i<3&&j<3&&!at.has(i+','+j));
    if(!next.length)continue;const[i,j]=next[Math.floor(rng()*next.length)];links.push([from,add(i,j)])}
  const rects=rooms.map(r=>[r.x-r.w/2,r.x+r.w/2,r.z-r.d/2,r.z+r.d/2]);
  for(const[a,b] of links)rects.push([Math.min(a.x,b.x)-2.3,Math.max(a.x,b.x)+2.3,Math.min(a.z,b.z)-2.3,Math.max(a.z,b.z)+2.3]);
  const cells=new Set();for(const[x0,x1,z0,z1] of rects)for(let i=Math.floor((x0-DX)/CELL_D);i<=Math.floor((x1-DX)/CELL_D);i++)for(let j=Math.floor(z0/CELL_D);j<=Math.floor(z1/CELL_D);j++){
    const x=DX+(i+.5)*CELL_D,z=(j+.5)*CELL_D;if(x>x0&&x<x1&&z>z0&&z<z1)cells.add(i+','+j)}
  return{rooms,rects,cells};
}
const THEMES=[['#6d6a86','#57546f','#3f3b58','#ff9a3c'],['#5f7a74','#4c645f','#33463f','#6dffb0'],['#7a6a5c','#655649','#46392f','#ffc04d'],['#6f7fa6','#5a698e','#3b4663','#8fd8ff'],['#6b4f86','#573f70','#3a2850','#e05cff']];
function dunBuild(D,floor){
  const th=THEMES[Math.floor((floor-1)/2)%THEMES.length],g=new THREE.Group(),tile=BOX(CELL_D*.97,.4,CELL_D*.97),wall=BOX(CELL_D,1.5,CELL_D),cap=BOX(CELL_D*1.02,.16,CELL_D*1.02),fp=[],wp=[],torches=[],seen=new Set();
  for(const k of D.cells){const[i,j]=k.split(',').map(Number),x=DX+(i+.5)*CELL_D,z=(j+.5)*CELL_D;fp.push(P(tile,hash(i,j)<.5?th[0]:th[1],x,-.2,z));
    for(const[a,b] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=(i+a)+','+(j+b);if(D.cells.has(n)||seen.has(n))continue;seen.add(n);
      const wx=DX+(i+a+.5)*CELL_D,wz=(j+b+.5)*CELL_D;wp.push(P(wall,th[2],wx,.55,wz),P(cap,th[1],wx,1.35,wz));if(hash(i+a,j+b+floor)<.09)torches.push([wx,wz])}}
  wp.push(P(BOX(70,.2,70),'#171226',DX+18,-.55,18));
  g.add(linMesh(fp),linMesh(wp));
  const fm=emissive(th[3],2.6);for(const[x,z] of torches){const f=new THREE.Mesh(CONE(.2,.5,6),fm);f.position.set(x,1.7,z);g.add(f);const h=glow(th[3],1.9,g,.6);h.position.set(x,1.75,z)}
  return g;
}
function portal(x,z,color){const g=new THREE.Group();g.position.set(x,0,z);const r=new THREE.Mesh(new THREE.TorusGeometry(1,.13,8,28),emissive(color,2.2));r.rotation.x=Math.PI/2;r.position.y=.12;g.add(r);const h=glow(color,3,g,.6);h.position.y=.8;return g}
function dunSpawn(floor,rooms){
  const rng=dunRng('musuh',floor),rule=Run.daily?ruleOf(Run.date):{};
  const pool=floor<3?['lumut','serigala']:floor<5?['lumut','serigala','kumbang']:floor<8?['kumbang','hantu','serigala']:['kumbang','hantu','bayang'];
  const make=(type,x,z,boost={})=>{const e=spawn(type,x,z,{tag:'dun',aggro:9,scale:(1+.22*(floor-1))*(boost.hp||1)*(rule.hp||1)}),k=e.kind;
    e.kind={...k,spd:k.spd*(rule.spd||1),dmg:Math.round(k.dmg*(1+.12*(floor-1))*(boost.dmg||1)*(rule.dmg||1)),gold:Math.round(k.gold*(1+.1*(floor-1))*(boost.gold||1)*(rule.gold||1))};
    if(rule.size)e.size=rule.size*(type==='kumbang'?.92:1);return e};
  rooms.slice(1).forEach(r=>{const n=Math.max(1,Math.min(5,2+Math.floor(floor/3))+(rule.extra||0));for(let i=0;i<n;i++){const a=i/n*TAU;make(pool[Math.floor(rng()*pool.length)],r.x+Math.cos(a)*2.6,r.z+Math.sin(a)*2.6)}});
  if(floor%5===0){const r=rooms[rooms.length-1],e=make(pool[pool.length-1],r.x,r.z,{hp:7,dmg:1.5,gold:8});e.size=1.7;e.bar.scale.set(2.4,.24,1)}
}
/* keep: pindah lantai, percobaan dan berkahnya diteruskan */
function dunClear(keep){
  if(!keep&&Run){Run=null;H.hp=Math.min(H.hp,stat.maxHp)}
  if(!Dun)return;enemies.filter(e=>e.tag==='dun').forEach(despawn);shots.forEach(s=>s.life=0);hazards.forEach(h=>{h.dmg=0;h.t=99});
  scene.remove(Dun.group);Dun.group.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BufferGeometry')o.geometry.dispose()});Dun=null;
}
function dunStart(floor,daily){
  dunClear();Run={daily:!!daily,date:today(),boons:{},t:0};
  if(daily){if(!dailyNow())S.daily={date:Run.date,best:0,time:0,tries:0,paid:false};S.daily.tries++;persist()}
  dunEnter(floor);
}
function dunEnter(floor){
  dunClear(true);if(!Run)Run={daily:false,date:today(),boons:{},t:0};
  enemies.slice().forEach(despawn);const D=dunLayout(dunRng('denah',floor)),start=D.rooms[0],end=D.rooms[D.rooms.length-1];
  D.floor=floor;D.group=dunBuild(D,floor);scene.add(D.group);D.start=start;D.end=end;D.cleared=false;D.stairs=null;
  D.exit=portal(start.x,start.z,'#52e3c6');D.group.add(D.exit);Dun=D;
  H.x=start.x;H.z=start.z+2.4;H.face=0;H.inv=Math.max(H.inv,1.5);camYaw=0;camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z);if(pet){pet.x=H.x+1;pet.z=H.z+1}
  dunSpawn(floor,D.rooms);
  banner(Run.daily?'Ruang harian: '+ruleOf(Run.date).name:'Ruang bawah tanah','Lantai '+floor,floor%5===0?'Penjaga lantai menunggu di ruang terdalam.':Run.daily?ruleOf(Run.date).note:'Kalahkan semua musuh untuk membuka tangga.');SFX.boom();
}
function dunLeave(){
  if(!Dun)return;dunClear();H.x=GATE.x;H.z=GATE.z+2.8;H.face=0;camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z);if(pet){pet.x=H.x+1;pet.z=H.z+1}persist();toast('Kembali ke Desa Lentera');
}
function updateDungeon(dt=0){
  if(!Dun||Dun.cleared)return;Run.t+=dt;if(enemies.some(e=>e.tag==='dun'&&!e.dead))return;
  const f=Dun.floor,gold=25+15*f,pots=f%5===0?2:0;Dun.cleared=true;S.gold+=gold;S.pots+=pots;
  let extra='';
  if(!Run.daily)S.deep=Math.max(S.deep,f);
  else if(S.daily&&S.daily.date===Run.date){const d=S.daily;
    if(f>d.best||(f===d.best&&Run.t<d.time)){d.best=f;d.time=Run.t}
    if(f>=3&&!d.paid){d.paid=true;S.dailyDone=(S.dailyDone||0)+1;S.gold+=150;S.pots+=2;extra='Hadiah harian +150 koin, +2 ramuan'}}
  Dun.stairs=portal(Dun.end.x,Dun.end.z,'#ffbf47');Dun.group.add(Dun.stairs);SFX.quest();
  banner('Lantai '+f+' bersih','Tangga terbuka',extra||'+'+gold+' koin'+(pots?'   +'+pots+' ramuan':''));persist();
}
/* sebelum turun: pilih satu dari tiga berkah */
function dunDescend(){
  const next=Dun.floor+1,rng=dunRng('berkah',next),keys=Object.keys(BOONS),pool=[];
  while(pool.length<3)pool.push(keys.splice(Math.floor(rng()*keys.length),1)[0]);
  const list=el('div',undefined,'list');
  for(const k of pool){const[n,d]=BOONS[k],b=btn('',()=>{Run.boons[k]=boon(k)+1;if(k==='baja')H.hp=Math.min(stat.maxHp,H.hp*1.2);if(k==='tabib'){H.hp=Math.min(stat.maxHp,H.hp+stat.maxHp*.5);S.pots+=2}closeModal();dunEnter(next)},'choice');
    b.append(el('span',n+(boon(k)?' (tingkat '+(boon(k)+1)+')':'')),el('small',d));list.append(b)}
  modal('Berkah untuk lantai '+next,[el('p','Pilih satu. Berlaku sampai kamu keluar dari ruang bawah tanah.'),list,btn('Nanti saja',closeModal,'wide')]);
}
function gateBlock(){
  if(R.wave)return'Desa sedang diserang. Bertahanlah dulu.';if(race)return'Selesaikan dulu antaran Tono.';if(R.found&&!R.home)return'Antar Dimas dulu.';return'';
}
function gateMenu(){
  const why=gateBlock(),top=Math.floor(S.deep/5)*5+1,go=(f,daily,label,cls)=>{const b=btn(label,()=>{closeModal();dunStart(f,daily)},cls);b.disabled=!!why;return b};
  const rule=ruleOf(today()),d=dailyNow();
  modal('Ruang Bawah Tanah',[
    el('h3','Ruang harian: '+rule.name),el('p',rule.note+' Denahnya sama sepanjang hari ini. Bersihkan 3 lantai untuk hadiah.'),
    el('p',d&&d.best?`Rekormu hari ini: lantai ${d.best} dalam ${clock(d.time)}.`+(d.paid?' Hadiah sudah diambil.':''):'Belum ada rekor hari ini.','hint'),
    go(1,true,'Masuk ruang harian','main'),
    el('h3','Penjelajahan bebas'),el('p',why||(S.deep?'Lantai terdalam: '+S.deep+'. Denahnya acak tiap kali masuk.':'Denahnya acak tiap kali masuk.'),'hint'),
    ...(top>1?[go(top,false,'Mulai dari lantai '+top,'wide'),go(1,false,'Mulai dari lantai 1','wide')]:[go(1,false,'Masuk','wide')]),btn('Nanti saja',closeModal,'wide')]);
}
function dunNear(){
  if(Dun){if(Dun.cleared&&dist(H.x,H.z,Dun.end.x,Dun.end.z)<2.4)return{label:'Turun ke lantai '+(Dun.floor+1),fn:dunDescend};
    if(dist(H.x,H.z,Dun.start.x,Dun.start.z)<2)return{label:'Keluar ke desa',fn:dunLeave};return null}
  if(S.main>=1&&dist(H.x,H.z,GATE.x,GATE.z)<3)return{label:'Ruang bawah tanah',fn:gateMenu};
}
function dunObjective(){
  if(Dun.cleared)return Dun.end;let best=Dun.end,bd=1e9;for(const e of enemies){if(e.dead||e.tag!=='dun')continue;const d=dist(H.x,H.z,e.x,e.z);if(d<bd){bd=d;best=e}}return best;
}
