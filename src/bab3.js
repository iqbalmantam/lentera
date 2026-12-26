
/* ================= BAB 3: KUBURAN TUA DAN AREA MISTIS ================= */
const KUBUR_GATE={x:KUBUR_AT.x,z:KUBUR_AT.z},KUBUR_BACK={x:KX,z:47},MIST_GATE={x:KX+36,z:-6},MIST_BACK={x:MX,z:47};
const inKubur=()=>H.x<-600&&H.x>-1000,inMistis=()=>H.x<=-1000&&H.x>-1400,inB3=()=>H.x<-600&&H.x>-1400;
const FLK=[];/* cahaya yang berkedip: {m,base,g,gb,ph} */

/* ---------- gear baru ---------- */
Object.assign(SHIELDS,{tulang:{name:'Perisai Tulang',desc:'Luka -32%. Jangkauan -0,2 m. Penyerang dekat terkena balasan.',guard:.32,rng:-.2,reflect:1,mesh:'Rectangle_Shield',tint:'#e8e0c8',glow:'#2fbf8f',from:'Kalahkan Ksatria Tulang',stage:14}});
Object.assign(WEAPONS,{bisik:{name:'Tempaan Bisikan',desc:'Serang +95%. Jangkauan +1,2 m. Kritis +14%, sedot darah 4%.',atk:.95,rng:1.2,crit:.14,steal:.04,tint:'#d7c8ff',glow:'#7a4aff',power:2,fx:'#a98aff',big:true,from:'Kalahkan Dewi Bayang',stage:17}});
Object.assign(AURAS,{arwah:{name:'Arwah Zamrud',c:'#6dffb0',open:()=>S.main>=15,hint:'Kalahkan Ksatria Tulang'},kabut:{name:'Kabut Mistis',c:'#b79cff',open:()=>S.main>=18,hint:'Selesaikan Bab 3'}});
BADGES.push(['bab3','Penyintas Kuburan','Selesaikan Bab 3',()=>S.main>=18],['juru','Juru Kunci','Nyalakan tiga obor makam',()=>S.main>=14]);

/* ---------- makhluk ---------- */
Object.assign(KIND,{
  tengkorak:{name:'Tengkorak Gentayangan',hp:240,dmg:42,spd:3.9,xp:70,gold:20,r:.65,reach:1.8,wind:.5,color:'#d8d0b8',rig:'beetle',make:()=>character('minion',{tint:'#d9d2bb',eyes:'#6dffb0'})},
  pemanahtulang:{name:'Pemanah Tulang',hp:200,dmg:40,spd:3.4,xp:75,gold:22,r:.6,reach:9,wind:.8,color:'#cfc7ad',rig:'knight',ranged:true,make:()=>character('srogue',{tint:'#cfc7ad',eyes:'#6dffb0'})},
  hantukubur:{name:'Hantu Kubur',hp:220,dmg:38,spd:3.3,xp:80,gold:24,r:.6,reach:6,wind:.85,color:'#8fe3c8',rig:'ghost',ranged:true,make:()=>character('smage',{tint:'#8fe3c8',eyes:'#ffffff'})},
  mayat:{name:'Mayat Hidup',hp:380,dmg:50,spd:3,xp:95,gold:28,r:.75,reach:2,wind:.7,color:'#6f8a6a',rig:'knight',make:()=>character('warrior',{tint:'#6f8a6a',eyes:'#c8ff6a',scale:1.15,weapon:'1H_Axe',weaponTint:'#9fb08a'})},
  ksatriatulang:{name:'Ksatria Tulang',hp:14000,dmg:58,spd:3.5,xp:700,gold:380,r:1.6,reach:4.2,wind:.9,color:'#9fe8c8',rig:'king',boss:true,stage:14,
    make:()=>character('warrior',{tint:'#d4ccb0',eyes:'#6dffb0',scale:2.2,weapon:'2H_Sword',weaponTint:'#cfe8d8',weaponGlow:'#1f8a5a'}),
    special(e,low){const m=Math.floor(Math.random()*3);
      if(m===0){for(let i=0;i<(low?9:5);i++)hazard(H.x+(i?rr(-8,8):0),H.z+(i?rr(-8,8):0),2.2,1.2+i*.1,44,'#6dffb0')}
      else if(m===1){const a=Math.atan2(H.x-e.x,H.z-e.z),lines=low?[-.45,0,.45]:[0];for(const off of lines)for(let i=1;i<=6;i++)hazard(e.x+Math.sin(a+off)*i*2.5,e.z+Math.cos(a+off)*i*2.5,1.7,.75+i*.09,46,'#9fe8c8')}
      else{hazard(e.x,e.z,7.5,1.3,50,'#9fe8c8');if(low&&enemies.length<7){spawn('tengkorak',e.x+4,e.z,{tag:'quest',aggro:40});spawn('pemanahtulang',e.x-4,e.z,{tag:'quest',aggro:40})}}}},
  bayangkabut:{name:'Bayang Kabut',hp:260,dmg:46,spd:3.6,xp:85,gold:25,r:.6,reach:7,wind:.85,color:'#9a86ff',rig:'ghost',ranged:true,make:()=>character('smage',{tint:'#9a86ff',eyes:'#ffffff'})},
  wujudcermin:{name:'Wujud Cermin',hp:360,dmg:54,spd:4.6,xp:100,gold:30,r:.65,reach:1.9,wind:.45,color:'#c9bfff',rig:'knight',make:()=>character('warrior',{tint:'#c9bfff',eyes:'#ffffff',weapon:'1H_Sword',weaponTint:'#e8e0ff'})},
  siluman:{name:'Siluman Serigala',hp:300,dmg:52,spd:5.4,xp:90,gold:28,r:.7,reach:1.8,wind:.4,color:'#8a7cff',rig:'wolf'},
  dewibayang:{name:'Dewi Bayang',hp:16500,dmg:60,spd:3.4,xp:1300,gold:700,r:1.3,reach:10,wind:.95,color:'#b79cff',rig:'queen',boss:true,ranged:true,stage:17,final:true,
    make:()=>character('mage',{tint:'#b79cff',scale:3.2,hide:['Spellbook','1H_Wand']}),
    special(e,low){const m=Math.floor(Math.random()*3);
      if(m===0){const n=low?18:12;for(let i=0;i<n;i++)shoot(e.x,e.z,i/n*TAU+T*2,low?10:8,'#b79cff',34,false,.32)}
      else if(m===1){for(let i=0;i<(low?12:7);i++)hazard(H.x+(i?rr(-9,9):0),H.z+(i?rr(-9,9):0),2.5,1+i*.12,44,'#8a6cff')}
      else{hazard(e.x,e.z,8.5,1.35,50,'#b79cff');if(low&&enemies.length<7){spawn('bayangkabut',e.x+5,e.z,{tag:'quest',aggro:40});spawn('wujudcermin',e.x-5,e.z,{tag:'quest',aggro:40})}}}}
});
Object.assign(EPITHET,{ksatriatulang:'Penjaga Kripta yang Tak Pernah Tidur',dewibayang:'Dewi di Balik Kabut'});
FACE['Ksatria Tulang']=['warrior',{tint:'#d4ccb0'}];FACE['Dewi Bayang']=['mage',{tint:'#b79cff'}];

/* ---------- daratan ---------- */
function b3Ground(cx,R0,c1,c2,c3,pools,under){
  const N=96,geo=new THREE.PlaneGeometry(R0*2,R0*2,N,N).rotateX(-Math.PI/2),p=geo.attributes.position,col=new Float32Array(p.count*3),a=C(c1),b=C(c2),w=C(c3),c=C('#000000');
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)+cx,z=p.getZ(i);const d=Math.hypot(x-cx,z);if(d>R0){const k=R0/d;x=cx+(x-cx)*k;z*=k}
    p.setXYZ(i,x-cx,d>59?-3.5:height(x,z),z);
    c.copy(a).lerp(b,smooth(.35,.65,fbm(x*.06,z*.06)));c.lerp(w,smooth(.62,.8,fbm(x*.15+9,z*.15)));
    for(const l of pools)c.lerp(C('#2a1f6a'),1-smooth(l[2],l[2]+3,dist(x,z,l[0],l[1])));
    c.convertSRGBToLinear();col.set([c.r,c.g,c.b],i*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const g=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,flatShading:true}));g.position.x=cx;g.receiveShadow=true;scene.add(g);
  const sea=new THREE.Mesh(new THREE.CircleGeometry(140,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:C(under),roughness:1}));sea.position.set(cx,-2.6,0);scene.add(sea);
}
b3Ground(KX,64,'#27322f','#1b2423','#3b4a43',[],'#03070a');
b3Ground(MX,64,'#2b2250','#181036','#4a3b86',POOLS,'#05030f');
const flame=(x,y,z,color,size,base=2.6)=>{const m=emissive(color,base),f=new THREE.Mesh(CONE(.2*size,.55*size,6),m);f.position.set(x,y,z);scene.add(f);const g=glow(color,2.4*size,f,.7);FLK.push({m,base,g,gb:.7,ph:rnd()*9});return f};
const groundY=(x,z)=>height(x,z);

/* --- kuburan --- */
(()=>{const parts=[],R=(i,j)=>hash(i*7.3,j*3.1);let n=0;
  for(let gx=-48;gx<=48;gx+=6)for(let gz=-40;gz<=44;gz+=6){
    const i=gx/6+9,j=gz/6+7,x=KX+gx+(R(i,j)-.5)*3,z=gz+(R(j,i)-.5)*3;
    if(Math.hypot(x-KX,z)>52||R(i+1,j+2)>.72)continue;
    if(dist(x,z,KX,-38)<17||dist(x,z,KUBUR_BACK.x,KUBUR_BACK.z)<8||dist(x,z,MIST_GATE.x,MIST_GATE.z)<7)continue;
    if([[-28,14],[28,10],[0,-6],[4,40],[0,6]].some(([dx,dz])=>dist(x,z,KX+dx,dz)<5))continue;
    const y=groundY(x,z),a=(R(j,i+3)-.5)*.5,k=n++%4;
    if(k===0)parts.push(P(BOX(.2,1.7,.2),'#8d9892',x,y+.85,z,{ry:a}),P(BOX(1.1,.2,.2),'#8d9892',x,y+1.25,z,{ry:a}));
    else parts.push(P(BOX(.95,1.2+R(i,j)*.5,.28),k===1?'#6b7571':'#59635f',x,y+.6,z,{ry:a,rz:(R(j,j)-.5)*.2}),P(CONE(.5,.25,4),'#59635f',x,y+1.35,z,{ry:a+.79,s:[1,.6,.3]}));
    parts.push(P(ICO(.7,0),'#222c28',x,y+.05,z+.7,{s:[1.1,.3,1.6]}));
    if(n%2)solid(x,z,.5);
  }
  /* pohon mati */
  for(let i=0;i<30;i++){const a=hash(i,5)*TAU,r=10+hash(i,6)*40,x=KX+Math.cos(a)*r,z=Math.sin(a)*r;if(dist(x,z,KX,-38)<16||dist(x,z,KUBUR_BACK.x,KUBUR_BACK.z)<7||dist(x,z,MIST_GATE.x,MIST_GATE.z)<7)continue;
    const y=groundY(x,z),h=3+hash(i,7)*2.5;parts.push(P(CYL(.15,.34,h,5),'#2a2622',x,y+h/2,z));
    for(let b=0;b<3;b++){const aa=b*2.1+i;parts.push(P(CYL(.05,.12,1.8,4),'#2a2622',x+Math.cos(aa)*.6,y+h*.8,z+Math.sin(aa)*.6,{rz:Math.cos(aa)*-.9,rx:Math.sin(aa)*.9}))}solid(x,z,.45)}
  /* pagar besi mengelilingi pemakaman */
  for(let i=0;i<110;i++){const a=i/110*TAU;if(Math.abs(Math.atan2(Math.sin(a-1.57),Math.cos(a-1.57)))<.1)continue;const x=KX+Math.cos(a)*55,z=Math.sin(a)*55,y=groundY(x,z);
    parts.push(P(CYL(.05,.05,1.8,4),'#1b1f20',x,y+.9,z),P(CONE(.09,.3,4),'#1b1f20',x,y+1.95,z));if(i%2)parts.push(P(BOX(3.2,.07,.07),'#1b1f20',x,y+1.2,z,{ry:-a+Math.PI/2}))}
  /* kapel runtuh */
  const cx=KX,cz=8;
  for(const[dx,dz,w,h,ry] of[[-7,0,6,5,0],[7,0,6,3.4,0],[-9,-5,.8,5,0],[0,-8,14,4.2,0]])parts.push(P(BOX(w,h,.9),'#4d5753',cx+dx,groundY(cx+dx,cz+dz)+h/2,cz+dz,{ry:dx<-8?1.57:ry}));
  for(const dx of[-7,-3,3,7])solid(cx+dx,cz,1.6);for(const dz of[-7,-12])solid(cx-9,cz+dz+7,1.2);
  parts.push(P(CONE(2.2,3,4),'#3a2f2c',cx-7,groundY(cx-7,cz)+6.5,cz,{ry:.79,s:[1.5,1,.5]}));
  mesh(parts)})();
/* mausoleum penjaga kripta */
(()=>{const x=KX,z=-52,parts=[P(BOX(16,6.4,7),'#4f5a56',x,3.2,z),P(CONE(9.4,4.4,4),'#35403d',x,8.6,z,{ry:.79,s:[1,1,.5]}),P(BOX(4,4.4,.6),'#0e1513',x,2.2,z+3.6)];
  for(const s of[-1,1])parts.push(P(CYL(.55,.7,5.6,8),'#6a7570',x+s*3.4,2.8,z+3.9),P(CYL(.8,.8,.4,8),'#8d9892',x+s*3.4,5.7,z+3.9));
  mesh(parts);for(let i=-3;i<=3;i++)solid(x+i*2.4,z,1.9);
  const door=new THREE.Mesh(new THREE.PlaneGeometry(3.4,4),emissive('#2fbf8f',1.2));door.position.set(x,2.2,z+3.95);scene.add(door);const g=glow('#6dffb0',7,scene,.45);g.position.set(x,2.4,z+5);FLK.push({m:door.material,base:1.2,g,gb:.45,ph:1});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(9,.12,6,56),emissive('#6dffb0',1.6));ring.rotation.x=Math.PI/2;ring.position.set(KX,.14,-38);scene.add(ring)})();
/* lentera arwah di sepanjang jalur */
for(const[dx,dz] of[[0,38],[-8,30],[8,26],[-4,18],[10,14],[-20,20],[22,2],[-24,-8],[14,-16],[-14,-24],[26,-28],[-30,6],[34,-6]]){
  const x=KX+dx,z=dz,y=groundY(x,z);mesh([P(CYL(.07,.09,2.6,5),'#22282a',x,y+1.3,z),P(BOX(.4,.5,.4),'#3a4340',x,y+2.75,z)]);flame(x,y+2.75,z,'#6dffb0',.9,2.2);solid(x,z,.2)}
/* obor makam (untuk misi) */
const TORCHES=[[KX-28,14,'Barat'],[KX+28,10,'Timur'],[KX,-6,'Tengah']].map(([x,z,n])=>{const y=groundY(x,z);
  mesh([P(CYL(.8,1,.8,7),'#3a4340',x,y+.4,z),P(CYL(.15,.2,1.6,5),'#22282a',x,y+1.4,z),P(CYL(.6,.4,.3,7),'#1b1f20',x,y+2.3,z)]);
  const f=new THREE.Mesh(CONE(.55,1.3,8),emissive('#7fe0ff',2.6));f.position.set(x,y+2.9,z);f.visible=false;scene.add(f);glow('#7fe0ff',4,f,.8);solid(x,z,1);return{x,z,n,f}});
const kuburGate=portal(KUBUR_GATE.x,KUBUR_GATE.z,'#6dffb0');scene.add(kuburGate);kuburGate.visible=false;
mesh([-1,1].flatMap(s=>[P(CYL(.28,.36,3.2,6),'#2a3330',s*1.55,1.6,0),P(CONE(.34,.7,4),'#1b2321',s*1.55,3.55,0)]).concat(P(BOX(3.5,.3,.5),'#33403c',0,3.2,0),P(BOX(.12,1,.12),'#cfd8d2',0,3.8,0),P(BOX(.6,.12,.12),'#cfd8d2',0,3.95,0)),vmat,kuburGate);
const kuburVeil=glow('#6dffb0',3.2,kuburGate,.5);kuburVeil.position.y=1.6;
const kuburBack=portal(KUBUR_BACK.x,KUBUR_BACK.z,'#52e3c6');scene.add(kuburBack);
const mistGate=portal(MIST_GATE.x,MIST_GATE.z,'#b79cff');scene.add(mistGate);mistGate.visible=false;
const mistBeam=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.2,24,10,1,true),new THREE.MeshBasicMaterial({color:C('#b79cff'),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));mistBeam.position.y=12;mistGate.add(mistBeam);
glow('#b79cff',5,mistGate,.6).position.y=1.6;

/* --- area mistis --- */
const mistFloaters=[];
(()=>{const parts=[];
  for(let i=0;i<22;i++){const a=hash(i,11)*TAU,r=8+hash(i,12)*44,x=MX+Math.cos(a)*r,z=Math.sin(a)*r;if(dist(x,z,MX,-38)<14||dist(x,z,MIST_BACK.x,MIST_BACK.z)<7||POOLS.some(l=>dist(x,z,l[0],l[1])<l[2]+2))continue;
    const y=groundY(x,z),h=1.6+hash(i,13)*3;for(let j=0;j<4;j++){const aa=j*1.6+i;parts.push(P(CONE(.45,h*(.6+j*.15),5),j%2?'#7a64e0':'#5a46c0',x+Math.cos(aa)*.5*(j>0),y+h*.3,z+Math.sin(aa)*.5*(j>0),{rz:Math.cos(aa)*.25,rx:Math.sin(aa)*.25}))}solid(x,z,.9)}
  for(let i=0;i<20;i++){const a=hash(i,21)*TAU,r=6+hash(i,22)*46,x=MX+Math.cos(a)*r,z=Math.sin(a)*r;if(dist(x,z,MX,-38)<15||dist(x,z,MIST_BACK.x,MIST_BACK.z)<7||POOLS.some(l=>dist(x,z,l[0],l[1])<l[2]+2))continue;
    const y=groundY(x,z),h=3.5+hash(i,23)*2.5;parts.push(P(CYL(.12,.28,h,5),'#cfc8e8',x,y+h/2,z));
    for(let b=0;b<3;b++){const aa=b*2.1+i;parts.push(P(CYL(.04,.1,1.9,4),'#cfc8e8',x+Math.cos(aa)*.5,y+h*.8,z+Math.sin(aa)*.5,{rz:Math.cos(aa)*-.9,rx:Math.sin(aa)*.9}))}solid(x,z,.4)}
  mesh(parts);
  const pm=emissive('#6a4fe0',.9);for(const[x,z,r] of POOLS){const pool=new THREE.Mesh(new THREE.CircleGeometry(r,28).rotateX(-Math.PI/2),pm);pool.position.set(x,.09,z);scene.add(pool);const g=glow('#8a6cff',r*2.2,scene,.35);g.position.set(x,.8,z)}
  /* pilar melayang */
  const pm2=emissive('#b79cff',.5);for(let i=0;i<9;i++){const a=i/9*TAU+.3,r=24+hash(i,31)*16,x=MX+Math.cos(a)*r,z=Math.sin(a)*r;if(dist(x,z,MX,-38)<14||dist(x,z,MIST_BACK.x,MIST_BACK.z)<8)continue;
    const m=new THREE.Mesh(CYL(.5,.7,3+hash(i,32)*2,6),vmat);const g=new THREE.Group();g.position.set(x,5+hash(i,33)*3,z);
    mesh([P(CYL(.5,.7,3.4,6),'#5d5486',0,0,0),P(BOX(1.6,.3,1.6),'#7a70a8',0,1.8,0),P(new THREE.OctahedronGeometry(.35),'#b79cff',0,2.5,0,{s:[.7,1.6,.7]})],vmat,g);scene.add(g);mistFloaters.push({g,y:g.position.y,ph:i})}
  /* lingkaran rune tempat Dewi menunggu */
  const rune=new THREE.Mesh(new THREE.TorusGeometry(9,.14,6,56),emissive('#b79cff',1.8));rune.rotation.x=Math.PI/2;rune.position.set(MX,.14,-38);scene.add(rune);
  const rune2=new THREE.Mesh(new THREE.TorusGeometry(5.5,.1,6,40),emissive('#8a6cff',1.6));rune2.rotation.x=Math.PI/2;rune2.position.set(MX,.16,-38);scene.add(rune2);mistFloaters.push({spin:rune2});
  for(let i=0;i<8;i++){const a=i/8*TAU,x=MX+Math.cos(a)*12.5,z=-38+Math.sin(a)*12.5;if(Math.abs(Math.atan2(Math.sin(a-1.57),Math.cos(a-1.57)))<.5)continue;
    mesh([P(CONE(.8,5.2,5),'#4a3d8a',x,2.6,z),P(new THREE.OctahedronGeometry(.4),'#b79cff',x,5.6,z,{s:[.7,1.7,.7]})]);solid(x,z,.9)}
})();
const mistBack=portal(MIST_BACK.x,MIST_BACK.z,'#52e3c6');scene.add(mistBack);

/* ---------- warga dan kemah musuh ---------- */
LOOK.ranu=['barbarian',{tint:'#c9d4cc',hide:CLASSES.barbar.hide}];FACE.Ranu=LOOK.ranu;
LOOK.laras=['hooded',{tint:'#d9c9ff',hide:CLASSES.pemanah.hide}];FACE.Laras=LOOK.laras;
const ranu=npc('ranu','Ranu, juru kunci makam',KX+5,41);
const laras=npc('laras','Laras, peziarah kabut',MX+5,41);
const KM=(type,dx,z,n,base)=>({type,x:base+dx,z,n,tag:type+dx+'_'+z,wait:0});
CAMPS.push(KM('tengkorak',-30,26,4,KX),KM('tengkorak',30,22,4,KX),KM('tengkorak',2,-18,3,KX),KM('pemanahtulang',-34,-10,3,KX),KM('pemanahtulang',34,-14,3,KX),
  KM('hantukubur',-14,22,3,KX),KM('hantukubur',16,-22,3,KX),KM('mayat',-26,-24,2,KX),KM('mayat',24,-30,2,KX),
  KM('bayangkabut',-26,24,4,MX),KM('bayangkabut',26,22,4,MX),KM('bayangkabut',0,0,3,MX),KM('wujudcermin',-32,-10,2,MX),KM('wujudcermin',32,-8,2,MX),KM('siluman',-10,-22,3,MX),KM('siluman',14,-28,3,MX));
CHESTS.push([KX-42,-14],[KX+40,24],[MX-40,-6],[MX+38,22]);

/* ---------- cerita ---------- */
const b3At=(inside,target)=>()=>inside()?target():KUBUR_GATE;
const mistAt=target=>()=>inMistis()?target():inKubur()?MIST_GATE:KUBUR_GATE;
const nextTorch=()=>TORCHES.filter((f,i)=>!((R.lit||0)>>i&1)).sort((a,b)=>dist(H.x,H.z,a.x,a.z)-dist(H.x,H.z,b.x,b.z))[0];
const torchCount=()=>TORCHES.filter((f,i)=>(R.lit||0)>>i&1).length;
const SEALS=[[MX-30,10],[MX+30,0],[MX,-24]];
const sealCount=()=>SEALS.filter((s,i)=>(R.lit||0)>>i&1).length;
MAIN.push(
 {t:'Bisikan dari Tanah',d:'Bicara dengan Nyai Sekar. Ada yang berbisik dari barat desa.',at:()=>inB3()?KUBUR_BACK:sekar,reward:[200,140]},
 {t:'Pagar Makam',reward:[550,260],d:()=>inKubur()?`Kalahkan Tengkorak Gentayangan (${R.n||0}/8).`:'Masuki Gerbang Kubur di barat desa.',at:b3At(inKubur,()=>hunt('tengkorak'))},
 {t:'Obor Makam',reward:[700,320],d:()=>R.act!==undefined?'Pertahankan obor! Habisi yang bangkit.':`Nyalakan obor makam (${torchCount()}/3).`,
  at:b3At(inKubur,()=>R.act!==undefined?TORCHES[R.act]:nextTorch())},
 {t:'Penjaga Kripta',reward:[900,450],d:'Hadapi Ksatria Tulang di depan kripta utara.',at:b3At(inKubur,()=>({x:KX,z:-34}))},
 {t:'Kabut Mistis',reward:[950,480],d:()=>inMistis()?`Kalahkan Bayang Kabut (${R.n||0}/8).`:'Masuki Gerbang Kabut di timur kuburan.',at:mistAt(()=>hunt('bayangkabut'))},
 {t:'Tiga Segel',reward:[1100,550],d:()=>R.boss?'Segel terbuka. Dewi menunggu di lingkaran rune.':`Ambil segel di Area Mistis, tiap segel dijaga (${sealCount()}/3).`,
  at:mistAt(()=>R.boss?{x:MX,z:-30}:SEALS.map((s,i)=>({x:s[0],z:s[1],i})).find(s=>!((R.lit||0)>>s.i&1)))},
 {t:'Dewi Bayang',reward:[1500,900],d:'Hadapi Dewi Bayang di lingkaran rune.',at:mistAt(()=>({x:MX,z:-34}))}
);
Object.assign(SIDE,{
  duka:{t:'Bunga untuk yang Pergi',need:5,d:s=>`Taruh bunga duka di nisan Kuburan Tua (${s.n}/5).`,at:s=>s.n>=5?ranu:items.find(i=>i.tag==='duka')||ranu},
  mayatburu:{t:'Mayat yang Bangkit',need:6,d:s=>`Kalahkan Mayat Hidup (${s.n}/6).`,at:s=>s.n>=6?ranu:hunt('mayat')||ranu},
  serpih:{t:'Serpihan Kabut',need:4,d:s=>`Kumpulkan serpihan kabut di Area Mistis (${s.n}/4).`,at:s=>s.n>=4?laras:items.find(i=>i.tag==='serpih')||laras},
  silumanburu:{t:'Siluman yang Mengintai',need:6,d:s=>`Kalahkan Siluman Serigala (${s.n}/6).`,at:s=>s.n>=6?laras:hunt('siluman')||laras}
});
const DUKA=[[-34,30],[36,34],[-40,-20],[40,-24],[-12,-30]].map(([x,z])=>[KX+x,z]);
const SERPIH=[[-34,26],[36,30],[-38,-14],[38,-20]].map(([x,z])=>[MX+x,z]);
const dukaParts=[P(CYL(.04,.05,.5,5),'#3a4a40',0,.25,0),...[0,1,2,3,4].map(i=>P(ICO(.13,0),i%2?'#f2f0ff':'#cfd8ff',Math.cos(i*1.256)*.14,.55+Math.sin(i)*.03,Math.sin(i*1.256)*.14))];
const serpihParts=[P(new THREE.OctahedronGeometry(.3),'#b79cff',0,.55,0,{s:[.7,1.7,.7]}),P(new THREE.OctahedronGeometry(.18),'#e8e0ff',.2,.4,.1,{s:[.7,1.5,.7],rz:.4})];
const pickSide=(id,max,color,label)=>it=>{const s=S.side[id];if(!s||s.state!==1||s.n>=max)return;s.n++;floatText(it.x,height(it.x,it.z)+1.6,it.z,label+' '+s.n,'#ffffff')};
function b3Items(){clearTag('duka');clearTag('serpih');clearTag('seal');
  let s=S.side.duka;if(s&&s.state===1)DUKA.slice(s.n).forEach(([x,z])=>item('duka',x,z,dukaParts,'#cfd8ff',{auto:true,pick:pickSide('duka',5,'#cfd8ff','Bunga')}));
  s=S.side.serpih;if(s&&s.state===1)SERPIH.slice(s.n).forEach(([x,z])=>item('serpih',x,z,serpihParts,'#b79cff',{auto:true,pick:pickSide('serpih',4,'#b79cff','Serpihan')}));
  if(S.main===16)SEALS.forEach(([x,z],i)=>{if(!((R.lit||0)>>i&1))item('seal',x,z,serpihParts,'#ffd35a',{auto:true,pick:()=>takeSeal(i)})})}
function takeSeal(i){
  R.lit=(R.lit||0)|1<<i;SFX.boom();const[x,z]=SEALS[i];
  ['bayangkabut','wujudcermin','siluman'].forEach((t,j)=>{const a=j/3*TAU+i;spawn(t,x+Math.cos(a)*6,z+Math.sin(a)*6,{tag:'quest',aggro:30})});
  if(sealCount()===3){R.boss=true;toast('Segel terakhir pecah. Lingkaran rune bergema...',4200)}else toast('Segel diambil ('+sealCount()+'/3). Penjaganya bangun!');persist()}

function b3Setup(){
  const p=S.prog&&S.prog.main===S.main?S.prog:null;
  if(p&&S.main>=12){R.n=p.n;R.boss=p.boss;R.lit=p.lit}
  if(S.main===16&&sealCount()===3)R.boss=true;
  delete R.act;b3Items();
}
function b3Kill(e){
  const sd=(id,max,type)=>{const q=S.side[id];if(q&&q.state===1&&e.type===type)q.n=Math.min(max,q.n+1)};
  sd('mayatburu',6,'mayat');sd('silumanburu',6,'siluman');
  if(R.won)return;
  if(S.main===12&&e.type==='tengkorak'){R.n=(R.n||0)+1;if(R.n>=8){R.won=true;later(.9,completeMain)}else persist()}
  if(S.main===15&&e.type==='bayangkabut'){R.n=(R.n||0)+1;if(R.n>=8){R.won=true;later(.9,completeMain)}else persist()}
}
function lightTorch(i){
  R.act=i;TORCHES[i].f.visible=true;SFX.boom();toast('Obor '+TORCHES[i].n+' menyala. Sesuatu bangkit dari tanah!');
  const f=TORCHES[i],set=[['tengkorak','tengkorak','tengkorak','pemanahtulang'],['mayat','tengkorak','hantukubur','pemanahtulang'],['mayat','mayat','hantukubur','hantukubur','tengkorak']][Math.min(2,torchCount())];
  set.forEach((t,j)=>{const a=j/set.length*TAU+i;spawn(t,f.x+Math.cos(a)*7,f.z+Math.sin(a)*7,{tag:'quest',aggro:30})});
}
/* suasana: kedip api, vinyet gelap, bisikan dan kemunculan tiba-tiba */
const dread=document.createElement('div');dread.id='dread';dread.setAttribute('aria-hidden','true');
dread.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity 1.2s;background:radial-gradient(ellipse at center,transparent 38%,rgba(2,6,6,.72) 100%)';document.body.append(dread);
let scareT=22,scareFx=0;const calmMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function b3Scare(){
  scareFx=1;if(!calmMotion){dread.style.transition='opacity .08s';dread.style.opacity=1;setTimeout(()=>{dread.style.transition='opacity 1.6s';dread.style.opacity=.7},140)}
  tone(52,2.4,'sawtooth',.12,0,.55,.9);hiss(1.8,.09,1400+Math.random()*1800);tone(semi(220,6),1.4,'sine',.03,.2,.97,.9);
  if(Math.random()<.5)for(let i=0;i<5;i++)tone(2400+Math.random()*900,.07,'sine',.012,i*.11,1,.3);
}
function b3Story(dt=.016){
  kuburGate.visible=S.main>=12;if(kuburGate.visible&&!kuburGate.userData.solid){kuburGate.userData.solid=true;for(const s of[-1,1])solid(KUBUR_GATE.x+s*1.55,KUBUR_GATE.z,.42)}
  mistGate.visible=S.main>=15;
  TORCHES.forEach((f,i)=>f.f.visible=S.main>13||(S.main===13&&(!!((R.lit||0)>>i&1)||R.act===i)));
  const inside=inB3();dread.style.opacity=inside&&!scareFx?(playing?.7:0):dread.style.opacity;
  if(!inside){if(dread.style.opacity!=='0'&&!scareFx)dread.style.opacity=0;return}
  if(scareFx>0)scareFx=Math.max(0,scareFx-dt*.8);
  for(const f of FLK){const k=.72+Math.sin(T*9+f.ph)*.12+Math.sin(T*23+f.ph*2)*.1+(Math.random()<.015?-.4:0);f.m.emissiveIntensity=f.base*k;f.g.material.opacity=f.gb*k}
  for(const f of mistFloaters){if(f.spin)f.spin.rotation.z+=dt*.5;else f.g.position.y=f.y+Math.sin(T*.8+f.ph)*.6}
  if(!bossNow&&!Dun){scareT-=dt;if(scareT<=0){scareT=rr(30,60);b3Scare()}}
  if(R.won)return;
  const m=S.main,none=t=>!enemies.some(e=>e.type===t);
  if(m===13&&inKubur()){
    if(R.act!==undefined&&!enemies.some(e=>e.tag==='quest'&&!e.dead)){R.lit=(R.lit||0)|1<<R.act;delete R.act;SFX.quest();
      if(torchCount()===3){R.won=true;toast('Tanah bergetar. Sesuatu besar bangun di depan kripta...',4200);later(1.4,completeMain)}else toast('Obor menyala ('+torchCount()+'/3).');persist()}
  }
  if(m===16&&R.boss&&!enemies.some(e=>e.tag==='quest'&&!e.dead)){R.won=true;later(.9,completeMain)}
  if(m===14&&none('ksatriatulang')&&inKubur()&&!R.met&&dist(H.x,H.z,KX,-30)<14){R.met=true;
    talk('Ksatria Tulang',['Kami menjaga... mereka yang tertidur.','Pedang ini lebih tua dari desamu, Penjaga.'],[['Aku datang untuk menutup makam ini',()=>bossSpawn('ksatriatulang',KX,-39)]])}
  if(m===17&&inMistis()&&none('dewibayang')&&!R.met&&dist(H.x,H.z,MX,-32)<12){R.met=true;
    talk('Dewi Bayang',['Setiap yang mati datang kepadaku, Penjaga. Mereka hanya ingin dikenang.','Sang Pemadam berjanji tak ada yang akan dilupakan, asal lenteramu padam.','Jangan menghalangi ingatan mereka. Atau jadilah salah satunya.'],[['Biarkan mereka beristirahat',()=>bossSpawn('dewibayang',MX,-42)]])}
}
function mistisEnding(){
  S.done3=true;persist();
  modal('Fajar di Atas Makam',[el('p','Dewi Bayang memudar menjadi serpihan cahaya. Kabut menipis, dan Kuburan Tua kembali sunyi. Kali ini sunyi yang damai.'),el('p','Serpihan ketiga jatuh ke tanganmu. Cap itu hampir utuh dan berdenyut ke arah barat, ke dataran yang tak henti disambar petir.'),
    el('p',`Kamu mencapai level ${S.lvl}. Misi sampingan selesai ${Object.values(S.side).filter(s=>s.state===2).length} dari ${Object.keys(SIDE).length}. Peti ditemukan ${S.chests.length} dari ${CHESTS.length}.`),
    btn('Lanjut menjelajah',closeModal,'main')]);
}
function b3Travel(to){
  const spots={kubur:[KUBUR_BACK.x,KUBUR_BACK.z-3],desa:[KUBUR_GATE.x,KUBUR_GATE.z+2.6],mistis:[MIST_BACK.x,MIST_BACK.z-3],kubur2:[MIST_GATE.x,MIST_GATE.z+3.2]}[to];
  H.x=spots[0];H.z=spots[1];H.face=Math.PI;camYaw=0;
  camPos.set(H.x,13,H.z+12);look.set(H.x,1,H.z);if(pet){pet.x=H.x+1;pet.z=H.z+1}shots.forEach(s=>s.life=0);hazards.forEach(h=>h.dmg=0);
  clearEnemies('quest');delete R.act;SFX.spin();scareT=14;persist();
  if(to==='kubur')banner('Bab 3','Kuburan Tua','Orang mati tak lagi diam');
  if(to==='mistis')banner('Bab 3','Area Mistis','Kabut yang mengingat segalanya');
}
function b3Near(){
  if(!inB3()){if(S.main>=12&&dist(H.x,H.z,KUBUR_GATE.x,KUBUR_GATE.z)<3)return{label:'Masuk Kuburan Tua',fn:()=>{const why=gateBlock();why?toast(why):b3Travel('kubur')}};return null}
  const leave=(label,to)=>({label,fn:()=>{bossNow?toast('Tidak bisa pergi saat melawan penjaga.'):b3Travel(to)}});
  if(inKubur()){
    if(dist(H.x,H.z,KUBUR_BACK.x,KUBUR_BACK.z)<3)return leave('Kembali ke desa','desa');
    if(S.main>=15&&dist(H.x,H.z,MIST_GATE.x,MIST_GATE.z)<3)return leave('Masuk Area Mistis','mistis');
    if(S.main===13&&!R.boss&&R.act===undefined){const i=TORCHES.findIndex((f,i)=>!((R.lit||0)>>i&1)&&dist(H.x,H.z,f.x,f.z)<3.2);if(i>=0)return{label:'Nyalakan obor',fn:()=>lightTorch(i)}}
  }else if(dist(H.x,H.z,MIST_BACK.x,MIST_BACK.z)<3)return leave('Kembali ke kuburan','kubur2');
  return null;
}
function b3Talk(n){
  if(n===sekar&&S.main>=11&&S.main<=11){
    talk(n.name,['Kamu dengar itu? Tanah di barat desa berbisik sejak Ratu Abu jatuh.','Dua serpihan cap itu bergetar ke arah barat. Sang Pemadam lewat sana lebih dulu.','Kuburan Tua terbangun. Orang-orang yang dulu menjaga Lentera tidak mau beristirahat.','Aku bukakan Gerbang Kubur. Hati-hati, di sana gelap dan sunyi. Jangan percaya apa pun yang bergerak tanpa suara.'],[['Buka gerbangnya',completeMain]]);return true}
  if(n===sekar&&S.main>11&&S.main<18){talk(n.name,[S.main<15?'Gerbang Kubur ada di barat desa. Bawa banyak ramuan.':'Kabut muncul dari balik kuburan. Gerbangnya di sisi timur makam.']);return true}
  if(n===ranu){
    const d=S.side.duka,m=S.side.mayatburu;
    if(d&&d.state===1&&d.n>=5)talk(n.name,['Bunga putih di nisan-nisan itu... mereka tenang malam ini. Terima kasih.'],[['Terima hadiah',()=>turnIn('duka',300,180,()=>S.pots+=3)]]);
    else if(m&&m.state===1&&m.n>=6)talk(n.name,['Enam mayat hidup kembali ke tanah. Aku bisa tidur nyenyak.'],[['Terima hadiah',()=>turnIn('mayatburu',350,220)]]);
    else{const c=[['Belanja',shop]];if(!d)c.push(['Misi: bunga duka',()=>{accept('duka');b3Items()}]);if(!m)c.push(['Misi: mayat hidup',()=>accept('mayatburu')]);c.push(['Pamit']);
      talk(n.name,[S.main>17?'Malam ini tidak ada suara dari bawah tanah.':'Aku juru kunci makam ini empat puluh tahun. Belum pernah kudengar nisan menangis.','Jangan nyalakan api di sembarang tempat. Mereka tertarik pada cahaya.'],c)}
    return true}
  if(n===laras){
    const k=S.side.serpih,g=S.side.silumanburu;
    if(k&&k.state===1&&k.n>=4)talk(n.name,['Serpihan ini adalah ingatan yang pecah. Aku bisa merangkainya kembali. Terima kasih.'],[['Terima hadiah',()=>turnIn('serpih',330,200,()=>S.pots+=3)]]);
    else if(g&&g.state===1&&g.n>=6)talk(n.name,['Siluman itu berhenti mengikutiku. Kau pemberani.'],[['Terima hadiah',()=>turnIn('silumanburu',400,260)]]);
    else{const c=[['Belanja',shop]];if(!k)c.push(['Misi: serpihan kabut',()=>{accept('serpih');b3Items()}]);if(!g)c.push(['Misi: siluman serigala',()=>accept('silumanburu')]);c.push(['Pamit']);
      talk(n.name,[S.main>17?'Kabut mulai menipis. Ini pertama kalinya aku melihat langit di sini.':'Kabut ini menyimpan wajah orang yang sudah pergi. Jangan terlalu lama menatapnya.'],c)}
    return true}
  return false;
}
function b3Marks(){
  const s=S.side,ready=(id,n)=>s[id]&&s[id].state===1&&s[id].n>=n;
  if(S.main===11)setMark(sekar,'!');
  setMark(ranu,ready('duka',5)||ready('mayatburu',6)?'?':!s.duka||!s.mayatburu?'!':null);
  setMark(laras,ready('serpih',4)||ready('silumanburu',6)?'?':!s.serpih||!s.silumanburu?'!':null);
}
function b3Map(c,dot){
  if(inKubur()){c.fillStyle='#2a3834';c.beginPath();c.arc(KX,0,57,0,TAU);c.fill();dot(KUBUR_BACK.x,KUBUR_BACK.z,'#52e3c6',2);if(S.main>=15)dot(MIST_GATE.x,MIST_GATE.z,'#b79cff',2);
    if(S.main===13)TORCHES.forEach((f,i)=>dot(f.x,f.z,(R.lit||0)>>i&1?'#7fe0ff':'#c9b7a8',1.8));dot(KX,-50,'#6dffb0',3)}
  else{c.fillStyle='#3a2f66';c.beginPath();c.arc(MX,0,55,0,TAU);c.fill();for(const[x,z,r] of POOLS)dot(x,z,'#6a4fe0',r);dot(MIST_BACK.x,MIST_BACK.z,'#52e3c6',2);if(S.main===16)SEALS.forEach(([x,z],i)=>{if(!((R.lit||0)>>i&1))dot(x,z,'#ffd35a',1.8)})}
}
if(!playing)offerContinue();
