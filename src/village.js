/* ---------- bangun kembali desa ---------- */
const PROJECTS=[
  {id:'menara',name:'Menara Jaga',desc:'Serang +8%.',cost:150,x:15,z:-6},
  {id:'lumbung',name:'Lumbung Desa',desc:'Darah maksimum +10%.',cost:250,x:-16,z:-8.4},
  {id:'tabib',name:'Balai Tabib',desc:'Pulang ke desa, ramuan diisi sampai 3.',cost:300,x:7,z:-14},
  {id:'tugu',name:'Tugu Lentera',desc:'Koin dari musuh +20%.',cost:450,x:-7,z:-14},
  /* terbuka setelah Bab 2: desa tumbuh dari hasil Lembah Abu */
  {id:'pasar',name:'Pasar Ramai',desc:'Harga di Bengkel Pak Bram turun 15%.',cost:500,x:-11,z:-15,need:()=>S.main>=11},
  {id:'kebun',name:'Kebun Bara',desc:'Balai Tabib mengisi ramuanmu sampai 5, bukan 3.',cost:650,x:9,z:-16.5,need:()=>S.main>=11},
  {id:'lonceng',name:'Menara Lonceng',desc:'XP yang didapat +10%.',cost:850,x:15.5,z:-10.5,need:()=>S.main>=11},
  {id:'perpus',name:'Perpustakaan Cahaya',desc:'Setiap naik level ada empat pilihan berkah.',cost:1000,x:-7,z:16,need:()=>S.main>=11}
];
const built=id=>S.built.includes(id);
const linMesh=(parts,mat=vmat)=>{const m=new THREE.Mesh(linGeo(parts),mat);m.castShadow=m.receiveShadow=true;return m};
for(const p of PROJECTS){
  const y=height(p.x,p.z),face=Math.atan2(-p.x,-p.z);solid(p.x,p.z,1.7);
  p.site=new THREE.Group();p.done=new THREE.Group();scene.add(p.site,p.done);p.done.visible=false;
  const put=(g,name,dx,dz,o)=>{const m=place(name,p.x+dx,p.z+dz,{y:height(p.x+dx,p.z+dz),...o});g.add(m);return m};
  p.site.add(linMesh([P(BOX(3.2,.12,3.2),'#8d7354',p.x,y+.04,p.z),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>P(CYL(.08,.1,1.1,6),'#6d4a35',p.x+a*1.45,y+.55,p.z+b*1.45)),
    P(BOX(2.9,.07,.07),'#c99a5b',p.x,y+.95,p.z-1.45),P(BOX(.07,.07,2.9),'#c99a5b',p.x-1.45,y+.95,p.z),P(BOX(.09,1,.09),'#6d4a35',p.x+Math.sin(face)*1.5,y+.5,p.z+Math.cos(face)*1.5),P(BOX(.9,.55,.08),'#e2bd82',p.x+Math.sin(face)*1.5,y+1.15,p.z+Math.cos(face)*1.5,{ry:face})]));
  put(p.site,'crate_A_big',-.6,-.4,{w:1.1,r:.4});put(p.site,'sack',.7,.3,{w:.9,r:2});put(p.site,'barrel',.3,-.8,{w:.8});
  if(p.id==='pasar'){put(p.done,'building_market_yellow',0,0,{w:4.2,r:face});put(p.done,'crate_B_small',2.1,1,{w:.8});put(p.done,'sack',-2,1.2,{w:.9})}
  if(p.id==='kebun'){put(p.done,'tent',0,0,{w:3.4,r:face,tint:'#ffb27a'});put(p.done,'barrel',1.9,1,{w:.8});const gl=glow('#ff8a3a',2.4,p.done,.6);gl.position.set(p.x,y+1.2,p.z)}
  if(p.id==='lonceng'){put(p.done,'building_tower_A_green',0,0,{w:3.4,r:face,tint:'#ffd9a0'});const gl=glow('#ffd35a',2.8,p.done,.55);gl.position.set(p.x,y+5.4,p.z)}
  if(p.id==='perpus'){put(p.done,'building_home_A_red',0,0,{w:4.4,r:face,tint:'#cfe0ff'});const gl=glow('#9ac4ff',2.6,p.done,.55);gl.position.set(p.x,y+2.4,p.z)}
  if(p.id==='menara')put(p.done,'building_tower_A_green',0,0,{w:3.2,r:face});
  if(p.id==='lumbung'){put(p.done,'building_home_B_blue',0,0,{w:4,r:face,tint:'#ffe2b0'});put(p.done,'sack',Math.sin(face)*2.3+.8,Math.cos(face)*2.3,{w:.9});put(p.done,'barrel',Math.sin(face)*2.3-.8,Math.cos(face)*2.3,{w:.8})}
  if(p.id==='tabib'){put(p.done,'tent',0,0,{w:3.8,r:face});put(p.done,'crate_B_small',1.9,1,{w:.8})}
  if(p.id==='tugu'){p.done.add(linMesh([P(CYL(1.5,1.8,.45,10),'#a9afc0',p.x,y+.22,p.z),P(CYL(.7,.9,.5,8),'#c3c9d8',p.x,y+.68,p.z),P(CYL(.22,.34,2.4,6),'#8d93a6',p.x,y+2.1,p.z),P(BOX(1,.14,1),'#d9a441',p.x,y+3.35,p.z),P(CONE(.75,.55,4),'#c2503f',p.x,y+4.45,p.z,{ry:.78}),
      ...[0,1,2,3].map(i=>P(BOX(.09,.8,.09),'#d9a441',p.x+Math.cos(i*1.57+.78)*.48,y+3.8,p.z+Math.sin(i*1.57+.78)*.48))]));
    const core=new THREE.Mesh(ICO(.3,0),emissive('#ffb545',2));core.position.set(p.x,y+3.85,p.z);const h=glow('#ffb545',3.2,p.done,.6);h.position.copy(core.position);p.done.add(core)}
}
function syncVillage(){for(const p of PROJECTS){const b=built(p.id),ok=!p.need||p.need();p.done.visible=b;p.site.visible=!b&&ok}}
function buildProject(p){
  if(built(p.id)||S.gold<p.cost)return false;const k=H.hp/stat.maxHp;S.gold-=p.cost;S.built.push(p.id);H.hp=stat.maxHp*k;syncVillage();SFX.quest();SFX.coin();
  shockwave(p.x,p.z,'#ffd35a',5,.7);burst(p.x,height(p.x,p.z)+1.5,p.z,'#ffd35a',60,8);gainXp(60);
  const n=S.built.length;banner(n===PROJECTS.length?'Desa sudah pulih':'Bangunan selesai',p.name,p.desc+'   ('+n+'/'+PROJECTS.length+')');persist();return true;
}
function projectMenu(p){
  const go=btn('Bangun ('+p.cost+' koin)',()=>{closeModal();buildProject(p)},'main');go.disabled=S.gold<p.cost;
  modal(p.name,[el('p',p.desc+' Bonusnya berlaku selamanya.'),el('p',S.gold<p.cost?`Koinmu ${S.gold}. Kurang ${p.cost-S.gold} koin lagi.`:`Koinmu ${S.gold}.`,'hint'),go,btn('Nanti saja',closeModal,'wide')]);
}
const nearProject=()=>S.main>=1&&PROJECTS.find(p=>!built(p.id)&&(!p.need||p.need())&&dist(H.x,H.z,p.x,p.z)<3.4);
