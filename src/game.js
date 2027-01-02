/* ================= keadaan ================= */
const KEY='penjaga-lentera-v1';
const fresh=()=>({v:1,lvl:1,xp:0,gold:20,pots:3,atkUp:0,armUp:0,perks:{},wpn:'',shd:'',main:0,side:{},chests:[],built:[],pet:'',pets:[],deep:0,daily:null,dailyDone:0,at:0,done:false});
let S=fresh(),saved=null,dbRef=null,dbChain=Promise.resolve(),playing=false,paused=false,curArea='desa',bossNow=null,T=0,shake=0;
const perk=k=>S.perks[k]||0,tal=k=>(TALENTS[S.cls]||[]).some(t=>t[0]===k)?S.perks['t_'+k]||0:0;
const DIFF={santai:{dmg:.6,hp:.8,name:'santai'},normal:{dmg:1,hp:1,name:'normal'},berat:{dmg:1.4,hp:1.3,name:'tantangan'}};
const diff=()=>DIFF[S.diff]||DIFF.normal;
const stat={
  get maxHp(){return Math.round((100+(S.lvl-1)*20+S.armUp*30+perk('hp')*40)*classOf().hp*(built('lumbung')?1.1:1)*(1+.2*boon('baja')))},
  get atk(){return Math.round((1+.08*tal('amuk')*(H.hp<stat.maxHp*.5?1:0))*(15+(S.lvl-1)*4+S.atkUp*6+perk('atk')*5)*classOf().atk*(1+weapon().atk)*(built('menara')?1.08:1)*(1+.2*boon('api')))},
  get spd(){return 7*(1+perk('spd')*.1)*classOf().spd*(1-(shield().slow||0))*(1+.12*boon('kilat'))},
  get crit(){return .08+perk('crit')*.1+(weapon().crit||0)+.15*boon('tajam')},
  get cdr(){return 1-Math.min(.6,Math.min(.45,perk('cdr')*.15+(shield().cdr||0))+.2*boon('fokus'))},
  get need(){return Math.round(80*Math.pow(S.lvl,1.5))}
};
let hero,heroId;
function setHero(id){if(id===heroId)return;if(hero){scene.remove(hero.g);hero.mixer.stopAllAction()}heroId=id;hero=makeHero(id);scene.add(hero.g);xray(hero)}
setHero('ksatria');
function paintGear(){const w=weapon(),a=AURAS[S.aura],fx=a&&a.c||w.fx;slashMat.color.copy(C(fx||'#ffe2a0'));trail.paint(fx)}
function refreshHero(){const p=hero.g.position.clone(),a=hero.g.rotation.y;heroId=null;setHero(S.cls||'ksatria');hero.g.position.copy(p);hero.g.rotation.y=a;paintGear()}
function equip(slot,id){const T=slot==='wpn'?WEAPONS:SHIELDS;if(!T[id]||!ownsGear(T,id))return false;S[slot]=id;refreshHero();persist();return true}
/* senjata yang lebih kuat langsung dipakai; perisai hanya kalau belum memakai satu pun */
function newGear(slot,id,delay=0){const T=slot==='wpn'?WEAPONS:SHIELDS,d=T[id];
  if(slot==='wpn'?d.atk>weapon().atk:!S.shd)equip(slot,id);
  later(delay,()=>{banner('Perlengkapan baru',d.name,d.desc);SFX.level()})}
const gearBy=test=>{for(const[slot,T] of[['wpn',WEAPONS],['shd',SHIELDS]])for(const id in T)if(id&&test(T[id],id))return[slot,id]};
const H={x:0,z:7,face:Math.PI,hp:100,atk:{t:1,combo:0},queued:false,cd:{spin:0,bolt:0,dodge:0},inv:0,dash:0,dx:0,dz:0,speed:0,combo:0,comboT:0,step:0};

function persist(){
  if(!playing||S.uji)return;S.at=Date.now();
  S.prog={main:S.main,n:R.n||0,boss:!!R.boss,found:!!R.found,home:!!R.home,br:brazierStep,lit:R.lit||0,cx:child?Math.round(child.x*10)/10:0,cz:child?Math.round(child.z*10)/10:0};saved=JSON.parse(JSON.stringify(S));
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  if(dbRef){const c=saved;dbChain=dbChain.then(()=>dbRef.set(c)).catch(()=>{})}
}
const valid=s=>s&&s.v===1&&typeof s.lvl==='number';
function offerContinue(){$('bCont').hidden=!saved;const ch=$('chapter');ch.hidden=!saved;/* MAIN lengkap setelah bab 2 dimuat */
  if(saved)ch.textContent=saved.main>23?'Badai sudah reda.':saved.main>=18?'Bab 4: '+(MAIN[saved.main]||{t:'Dataran Badai'}).t:saved.main>17?'Kuburan dan kabut sudah tenang.':saved.main>=11?'Bab 3: '+(MAIN[saved.main]||{t:'Kuburan Tua'}).t:saved.main>10?'Lembah Abu sudah tenang.':saved.main>=6?'Bab 2: '+(MAIN[saved.main]||{t:'Lembah Abu'}).t:'Bab 1: '+MAIN[saved.main].t;if(saved){$('bCont').textContent='Lanjutkan (level '+saved.lvl+')';$('bNew').className='';$('bCont').className='main';$('bNew').textContent='Mulai dari awal'}}
try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))saved=s}catch(e){}
(async()=>{try{if(!window.claude)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const r=db.doc('data/users/'+await user.id()+'/save'),snap=await r.get();dbRef=r;
  if(snap.exists){const d=JSON.parse(JSON.stringify(snap.data()));if(valid(d)&&(!saved||d.at>saved.at)){saved=d;if(!playing)offerContinue()}}}catch(e){}})();

/* ================= UI ================= */
let toastT;
function toast(t,ms=2400){const el=$('toast');el.textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>el.textContent='',ms)}
const floats=[];
function floatText(x,y,z,text,color){const d=document.createElement('div');d.className='dmg';d.textContent=text;d.style.color=color;$('fx').append(d);floats.push({d,p:new V3(x,y,z),t:0})}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function btn(text,fn,cls){const b=el('button',text,cls);b.onclick=()=>{SFX.talk();fn()};return b}
function modal(title,nodes){const c=$('modal').firstElementChild;c.replaceChildren(el('h2',title),...nodes);$('modal').hidden=false;paused=true;releaseInput();const f=c.querySelector('button');f&&f.focus({preventScroll:true})}
function closeModal(){$('modal').hidden=true;paused=false}
function talk(name,lines,choices){
  paused=true;releaseInput();let i=0;const box=$('talk');box.hidden=false;
  const face=portrait(name),img=box.querySelector('img');img.hidden=!face;if(face)img.src=face;
  const show=()=>{box.querySelector('h4').textContent=name;box.querySelector('p').textContent=lines[i];const row=box.querySelector('.row');
    const close=fn=>{box.hidden=true;paused=false;fn&&fn()};
    if(i<lines.length-1)row.replaceChildren(btn('Lanjut',()=>{i++;show()},'main'));
    else row.replaceChildren(...(choices||[['Baik']]).map((c,j)=>btn(c[0],()=>close(c[1]),j===0?'main':'')));
    row.querySelector('.main').focus({preventScroll:true})};
  show();
}

/* ================= dunia: NPC, benda ================= */
const npcs=[];
const WPN=['Spellbook','1H_Wand','1H_Crossbow','2H_Crossbow','Knife','Throwable','1H_Axe','2H_Axe','Barbarian_Round_Shield','Mug'];
const LOOK={sekar:['mage',{tint:'#ffe6c8',hide:['Spellbook','1H_Wand']}],bram:['barbarian',{scale:1.08,hide:['1H_Axe','2H_Axe','Barbarian_Round_Shield','Mug','Barbarian_Hat']}],
  kirana:['hooded',{tint:'#c8f5d4',hide:WPN}],tono:['rogue',{scale:.95,hide:WPN}]};
function npc(id,name,x,z){const r=character(...LOOK[id]);r.g.position.set(x,height(x,z),z);scene.add(r.g);
  const mark=makeMark();mark.position.y=2.75;r.g.add(mark);const n={id,name,x,z,rig:r,mark,seed:rnd()*9};npcs.push(n);solid(x,z,.55);return n}
function makeMark(){const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,toneMapped:false}));s.scale.set(.85,.85,1);s.visible=false;return s}
const markTex={};for(const[ch,col] of[['!','#ffbf47'],['?','#52e3c6']]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='900 104px Georgia';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#1a1030';x.strokeText(ch,64,68);x.fillStyle=col;x.fillText(ch,64,68);markTex[ch]=new THREE.CanvasTexture(c)}
function setMark(n,ch){n.mark.visible=!!ch;if(ch){n.mark.material.map=markTex[ch];n.mark.material.needsUpdate=true}}
const sekar=npc('sekar','Nyai Sekar',-2.6,4.2,{coat:'#7a3f9d',trim:'#ffd35a',hair:'#e9e4f5',staff:'#ffd35a',skin:'#d9a57c'});
const bram=npc('bram','Pak Bram, pandai besi',7.6,-4,{coat:'#8a4a2c',trim:'#3a3f5e',hair:'#2b1b12',beard:'#2b1b12',skin:'#c98f66',scale:1.08});
const kirana=npc('kirana','Kirana, tabib',-8.5,-3,{coat:'#2f8f6a',trim:'#e9f7ef',hair:'#3a1f1a',hat:'straw',skin:'#f0b98f'});
const tono=npc('tono','Tono, kurir',5,11,{coat:'#d08a2c',trim:'#fff2c4',hair:'#4a2a14',scale:.92});

const items=[];/* benda yang bisa diambil */
function item(tag,x,z,parts,color,o={}){const g=new THREE.Group();g.position.set(x,height(x,z),z);scene.add(g);
  const m=new THREE.Mesh(linGeo(parts),o.mat||actorMat());m.castShadow=true;g.add(m);const gl=glow(color,o.glow||1.6,g,.55);gl.position.y=.6;
  const it={tag,x,z,g,m,gl,alive:true,...o};items.push(it);return it}
function removeItem(it){it.alive=false;scene.remove(it.g);items.splice(items.indexOf(it),1)}
const clearTag=t=>items.filter(i=>i.tag===t).forEach(removeItem);
const mushParts=[P(CYL(.08,.12,.4,6),'#f3ead2',0,.2,0),P(ICO(.3,1),'#52e3c6',0,.45,0,{s:[1,.6,1]}),P(CYL(.05,.07,.24,6),'#f3ead2',.3,.12,.1),P(ICO(.17,1),'#8affd9',.3,.27,.1,{s:[1,.6,1]})];
const oreParts=[P(ICO(.42),'#5a5f78',0,.3,0,{j:.5}),P(new THREE.OctahedronGeometry(.22),'#ff9a4a',.15,.65,0),P(new THREE.OctahedronGeometry(.16),'#ffb86a',-.25,.5,.12)];
const chestParts=[P(BOX(.95,.55,.65),'#8a5a32',0,.3,0),P(CYL(.33,.33,.95,8),'#a06c3c',0,.57,0,{rz:1.57}),P(BOX(.12,.85,.72),'#ffd35a',-.28,.45,0),P(BOX(.12,.85,.72),'#ffd35a',.28,.45,0),P(BOX(.16,.2,.08),'#ffd35a',0,.55,.34)];
const CHESTS=[[-25,-22],[-86,22],[-50,-24],[84,-22],[44,34],[26,-84],[-22,-78]];
function placeChests(){clearTag('chest');CHESTS.forEach(([x,z],i)=>{if(!S.chests.includes(i)){const it=item('chest',x,z,chestParts,'#ffd35a',{i,label:'Buka peti'});it.m.visible=false;const c=place('chest_gold',0,0,{w:1.3,y:0});it.g.add(c)}})}

/* obor teka-teki */
const BR_ORDER=[2,0,3,1];/* Timur, Barat, Selatan, Utara */
const braziers=[[53,-1,'Barat'],[71,-1,'Utara'],[71,13,'Timur'],[53,13,'Selatan']].map(([x,z,n])=>{const y=height(x,z);
  place('column',x,z,{h:1.5,sink:.05});mesh([P(CYL(.55,.3,.3,8),'#4b3f33',x,y+1.55,z)]);
  const f=new THREE.Mesh(CONE(.34,.8,7),emissive('#ff8a2a',3));f.position.set(x,y+1.75,z);f.visible=false;scene.add(f);const g=glow('#ff8a2a',3,f,.8);solid(x,z,.6);return{x,z,n,f,lit:false}});
let brazierStep=0;
const statue={x:62,z:6};
mesh([P(BOX(1.6,.6,1.6),'#b89a6a',62,height(62,6)+.3,6),P(CYL(.35,.6,1.8,6),'#dcc394',62,height(62,6)+1.5,6),P(ICO(.42,1),'#dcc394',62,height(62,6)+2.7,6),P(new THREE.TorusGeometry(.7,.09,6,16),'#ffd35a',62,height(62,6)+2.75,5.9)]);solid(62,6,1.1);

/* ================= musuh ================= */
const enemies=[],ringGeo=new THREE.RingGeometry(.86,1,40),discGeo=new THREE.CircleGeometry(1,40);
ringGeo.rotateX(-Math.PI/2);discGeo.rotateX(-Math.PI/2);
function decal(color,o){return new THREE.Mesh(o?discGeo:ringGeo,new THREE.MeshBasicMaterial({color:C(color),transparent:true,opacity:o||.95,depthWrite:false,side:THREE.DoubleSide}))}
function spawn(type,x,z,o={}){
  const k=KIND[type],rig=creature(type);scene.add(rig.g);if(!rig.glb)blob(rig.g,k.r*2.6);
  const bar=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false,transparent:true}));
  const cv=document.createElement('canvas');cv.width=128;cv.height=16;bar.material.map=new THREE.CanvasTexture(cv);bar.scale.set(1.3,.16,1);
  const top={treant:6,golem:4.8,queen:4.4,king:5.4,wolf:1.9,ghost:2.8,knight:2.5,slime:1.5,beetle:2.2}[k.rig];
  if(!k.boss){scene.add(bar);bar.visible=false}
  const scale=(o.scale||1)*diff().hp,e={type,kind:k,rig,x,z,hx:x,hz:z,hp:k.hp*scale,max:k.hp*scale,face:rnd()*TAU,state:'idle',wind:0,strike:0,cool:rr(.4,1.4),flash:0,kx:0,kz:0,seed:rnd()*9,bar,cv,top,
    tag:o.tag||'',aggro:o.aggro||(k.boss?16:10),goal:o.goal||null,special:4,dead:0};
  rig.g.position.set(x,height(x,z),z);enemies.push(e);return e;
}
function despawn(e){scene.remove(e.rig.g);scene.remove(e.bar);if(e.decal)scene.remove(e.decal);const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);if(bossNow===e)bossNow=null}
const clearEnemies=tag=>enemies.filter(e=>e.tag===tag).forEach(despawn);
function drawBar(e){const c=e.cv.getContext('2d');c.clearRect(0,0,128,16);c.fillStyle='#10122a';c.fillRect(0,0,128,16);c.fillStyle=e.elite?'#ffc233':'#ff5d73';c.fillRect(3,3,122*Math.max(0,e.hp/e.max),10);e.bar.material.map.needsUpdate=true}
/* kawanan liar yang muncul kembali */
const CAMPS=[['lumut',-34,12,4],['lumut',-48,-10,4],['serigala',-64,20,3],['serigala',-80,-8,3],['lumut',-58,26,3],['kumbang',42,-10,3],['kumbang',48,24,3],['kumbang',76,4,3],['hantu',-18,-60,3],['hantu',20,-66,3],['bayang',-10,52,2],['bayang',12,54,2]]
  .map(([type,x,z,n])=>({type,x,z,n,tag:'camp'+x+'_'+z,wait:0}));
function updateCamps(dt){for(const c of CAMPS){
  if(enemies.some(e=>e.tag===c.tag))continue;c.wait-=dt;if(c.wait>0||dist(H.x,H.z,c.x,c.z)<18||dist(H.x,H.z,c.x,c.z)>75)continue;
  const eliteAt=S.main>=2&&Math.random()<.2?Math.floor(Math.random()*c.n):-1;
  for(let i=0;i<c.n;i++){const a=i/c.n*TAU,e=spawn(c.type,c.x+Math.cos(a)*2.4,c.z+Math.sin(a)*2.4,{tag:c.tag});if(i===eliteAt)makeElite(e)}c.wait=40}}
function makeElite(e){
  const k=e.kind;e.elite=true;e.hp=e.max=e.max*3;e.dmgMul=1.3;e.size=(e.type==='kumbang'?.92:1)*1.4;
  const g=glow('#ffd35a',3.4,e.rig.g,.5);g.position.y=1;const ring=decal('#ffd35a');ring.material.opacity=.7;ring.scale.setScalar(2.2);ring.position.y=.14;e.rig.g.add(ring);
  e.bar.visible=true;e.bar.scale.set(1.9,.22,1);drawBar(e)}

/* ---------- efek ---------- */
let hitStop=0,cine=0,cineTarget=null,fovKick=0;
const buzz=ms=>{try{navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate(ms)}catch(e){}};
const trail=(()=>{const N=14,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6),idx=[];
  for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}geo.setIndex(idx);
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;scene.add(m);
  const pts=[],base=new V3(),tip=new V3(),tint=C('#ffb545').convertSRGBToLinear(),hi=[.55,.42,.2];
  return{paint(fx){tint.copy(C(fx||'#ffb545').convertSRGBToLinear());const c=fx?C(fx):null;hi.splice(0,3,...(c?[c.r*.55,c.g*.55,c.b*.55]:[.55,.42,.2]))},update(on,dt){
    for(const p of pts)p.age+=dt;while(pts.length&&pts[pts.length-1].age>.16)pts.pop();
    if(on&&hero.blade){hero.g.updateMatrixWorld(true);const b=hero.blade;b.mesh.localToWorld(base.copy(b.a));b.mesh.localToWorld(tip.copy(b.t));pts.unshift({a:base.clone(),b:tip.clone(),age:0});if(pts.length>N)pts.pop()}
    for(let i=0;i<N;i++){const p=pts[Math.min(i,pts.length-1)];if(!p){col.fill(0);break}const f=i<pts.length?Math.max(0,1-p.age/.16):0;
      pos.set([p.a.x,p.a.y,p.a.z,p.b.x,p.b.y,p.b.z],i*6);col.set([tint.r*f*.08,tint.g*f*.08,tint.b*f*.08,f*hi[0],f*hi[1],f*hi[2]],i*6)}
    geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;}}})();
const lockRing=decal('#ffd35a');lockRing.visible=false;scene.add(lockRing);
/* percikan: satu InstancedMesh (satu draw call) dan objek partikel yang dipakai ulang, tampilan sama seperti sebelumnya */
const SPARK_MAX=220,sparks=[],sparkPool=Array.from({length:SPARK_MAX},()=>({x:0,y:0,z:0,v:new V3(),t:0,rx:0,c:null})),sparkCols={};
const sparkIM=new THREE.InstancedMesh(BOX(.13,.13,.13),new THREE.MeshBasicMaterial({color:0xffffff}),SPARK_MAX),_sm=new THREE.Matrix4(),_sp=new V3(),_ss=new V3(),_sq=new THREE.Quaternion(),_sx=new V3(1,0,0);
sparkIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);sparkIM.setColorAt(0,new THREE.Color());sparkIM.instanceColor.setUsage(THREE.DynamicDrawUsage);sparkIM.frustumCulled=false;sparkIM.count=0;scene.add(sparkIM);
function burst(x,y,z,color,n=14,power=5){if(ultra)gpuBurst(x,y,z,color,n,power);const c=sparkCols[color]||(sparkCols[color]=C(color).multiplyScalar(1.6));
  for(let i=0;i<n;i++){const s=sparkPool.pop();if(!s)break;s.x=x;s.y=y;s.z=z;s.v.set(rr(-1,1),rr(.2,1.4),rr(-1,1)).multiplyScalar(power*.8);s.t=rr(.35,.8);s.rx=0;s.c=c;sparks.push(s)}}
const waves=[];
function shockwave(x,z,color,r,dur=.4){const m=decal(color);m.position.set(x,height(x,z)+.2,z);scene.add(m);waves.push({m,r,t:0,dur})}
const slashGeo=new THREE.RingGeometry(1.1,2.5,24,1,-1.15,2.3);slashGeo.rotateX(-Math.PI/2);slashGeo.rotateY(-Math.PI/2);
const slashMat=new THREE.MeshBasicMaterial({color:C('#ffe2a0'),transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
const slash=new THREE.Mesh(slashGeo,slashMat);scene.add(slash);
const shots=[];
const shotPool={};
function shoot(x,z,a,speed,color,dmg,friendly,size=.28,o={}){const key=color+size+(o.arrow?'a':''),pool=shotPool[key]||(shotPool[key]=[]);let m=pool.pop();
  if(!m){m=new THREE.Mesh(ICO(size,1),emissive(color,2.6));glow(color,size*7,m,.75);m.userData.key=key}
  const y=height(x,z)+1.2;m.position.set(x,y,z);m.rotation.set(0,0,0);m.scale.set(1,1,1);scene.add(m);
  if(o.arrow){m.scale.set(.55,.55,4);m.rotation.y=a}
  shots.push({m,x,z,y,vx:Math.sin(a)*speed,vz:Math.cos(a)*speed,dmg,friendly,color,life:o.life||1.8,hit:new Set(),sweet:o.sweet,arrow:o.arrow,pierce:o.pierce,splash:o.splash})}
const hazards=[];/* lingkaran bahaya bertunda */
function hazard(x,z,r,delay,dmg,color){const a=decal(color,.28),b=decal(color);for(const m of[a,b]){m.position.set(x,height(x,z)+.18,z);scene.add(m)}b.scale.setScalar(r);hazards.push({x,z,r,delay,t:0,dmg,color,a,b})}

/* ================= pertarungan ================= */
function damageEnemy(e,amount,kx=0,kz=0){
  if(e.dead)return;const crit=Math.random()<stat.crit,d=Math.round(amount*(crit?1.8:1)*(.9+Math.random()*.2));
  e.hp-=d;charge(e.kind.boss?4:5);e.flash=.14;e.state='chase';e.pop=1;hitStop=Math.max(hitStop,crit?.09:.05);buzz(crit?28:12);
  if(!e.kind.boss){e.stagger=.22;e.wind=0;e.cool=Math.max(e.cool,.45);if(e.decal){scene.remove(e.decal);e.decal=null}}if(!e.kind.boss){e.kx+=kx*7;e.kz+=kz*7;e.bar.visible=true;drawBar(e)}
  floatText(e.x,height(e.x,e.z)+e.top*.8,e.z,crit?d+'!':d,crit?'#ffbf47':'#ffffff');
  burst(e.x,height(e.x,e.z)+Math.min(2,e.top*.55),e.z,e.kind.color,7,4);SFX.hit(e.x,e.z,crit);shake=Math.max(shake,crit?.28:.12);
  const steal=.04*(perk('life')+boon('vampir'))+(weapon().steal||0);if(steal&&H.hp>0)H.hp=Math.min(stat.maxHp,H.hp+d*steal);
  if(weapon().slow&&!e.kind.boss)e.slow=weapon().slow;
  if(e.hp<=0)killEnemy(e);
}
let combo=0,comboT=0;
function addCombo(e){
  S.kills=(S.kills||0)+1;if(nightK>.6)S.nightKills=(S.nightKills||0)+1;
  
  if(e.tag==='dun'&&false)return;combo++;comboT=5;const n=combo;if(n>(S.bestCombo||0)){S.bestCombo=n;if(n===15&&!S.aura)toast('Aura Pelangi terbuka di menu Pengaturan > Penampilan',3600)}
  if(n>=3)floatText(H.x,height(H.x,H.z)+2.9,H.z,'Combo x'+n,n>=10?'#ffbf47':'#ffffff');
  if(n===5||n===10||n%10===0){const b=n*3;S.gold+=b;floatText(H.x,height(H.x,H.z)+3.5,H.z,'+'+b+' koin bonus','#ffd35a');SFX.quest&&SFX.pick&&SFX.pick();burst(H.x,height(H.x,H.z)+1.5,H.z,'#ffd35a',18,6)}
}
function killEnemy(e){
  e.dead=.001;e.bar.visible=false;if(e.decal){scene.remove(e.decal);e.decal=null}
  burst(e.x,height(e.x,e.z)+1,e.z,e.kind.color,e.kind.boss?70:20,e.kind.boss?10:5);
  const loot=e.arena?0:Math.round(e.kind.gold*(e.elite?4:1)*(built('tugu')?1.2:1)*(1+.4*boon('harta')));S.gold+=loot;if(loot)floatText(e.x,height(e.x,e.z)+1.2,e.z,'+'+loot+' koin','#ffd35a');addCombo(e);gainXp(e.arena?0:Math.round(e.kind.xp*(e.elite?3:1)*(1+Math.min(.3,(combo-1)*.03))*(nightK>.6?1.15:1)));
  if(e.elite){S.elites=(S.elites||0)+1;S.pots++;floatText(e.x,height(e.x,e.z)+2.4,e.z,'Elit tumbang! +1 ramuan','#ffd35a')}
  if(!e.arena&&!e.elite&&Math.random()<.07){S.pots++;floatText(e.x,height(e.x,e.z)+2,e.z,'+1 ramuan','#52e3c6')}
  if(e.kind.boss){bossNow=null;SFX.boom();shake=1;shockwave(e.x,e.z,e.kind.color,14,1);
    hitStop=.9;fovKick=2.2;/* gerak lambat singkat dan hujan koin */
    for(let i=0;i<5;i++)later(.15+i*.22,()=>{burst(e.x+rr(-2,2),height(e.x,e.z)+3,e.z+rr(-2,2),'#ffd35a',26,9);if(i%2===0)SFX.pick&&SFX.pick()})}
  onKill(e);
}
/* level hanya naik penuh bila raja tiap bab sudah tumbang: XP tetap terkumpul, tapi level tertahan di batas bab */
const RAJA=['raja','ratuabu','dewibayang','rajabadai'],NAMA_RAJA=['Raja Gerhana','Ratu Abu','Dewi Bayang','Raja Badai'],BATAS=[5,8,11,14,20];let batasInfo=-1;
function rajaTumbang(){let n=0;for(let i=0;i<4;i++){if((S.kings&&S.kings[RAJA[i]])||[S.done,S.done2,S.done3,S.done4][i])n++;else break}return n}
const levelCap=()=>Math.max(BATAS[rajaTumbang()],S.lvl);
const tertahan=()=>S.lvl>=levelCap()&&S.xp>=stat.need;
function gainXp(n){
  if(petBonus('kunang'))n=Math.round(n*1.15);if(built('lonceng'))n=Math.round(n*1.1);
  S.xp+=n;let up=0;const cap=levelCap();
  while(S.xp>=stat.need){if(S.lvl>=cap){S.xp=stat.need;const k=rajaTumbang();if(k<4&&batasInfo!==k){batasInfo=k;toast('Level '+S.lvl+' tertahan. Kalahkan '+NAMA_RAJA[k]+' untuk naik level.',4800)}break}S.xp-=stat.need;S.lvl++;up++}
  if(up){H.hp=stat.maxHp;SFX.level();shockwave(H.x,H.z,'#ffd35a',6,.7);burst(H.x,height(H.x,H.z)+1,H.z,'#ffd35a',40,6);pendingPerks+=up;if(S.lvl-up<2&&S.lvl>=2)toast('Jurus baru: '+classOf().s1,3200)}
}
let pendingPerks=0;
const PERKS=[['hp','Jantung Baja','+40 darah maksimum'],['atk','Bilah Tajam','+5 kekuatan serang'],['spd','Langkah Angin','+10% kecepatan lari'],['crit','Mata Elang','+10% peluang pukulan kritis'],['cdr','Pikiran Jernih','Jeda jurus 15% lebih singkat'],['life','Cahaya Pemulih','Pulihkan darah saat memukul']];
const sideDone=()=>Object.values(S.side).filter(s=>s.state===2).length;
const AURAS={
  '':{name:'Tanpa aura',open:()=>true},
  lentera:{name:'Cahaya Lentera',c:'#ffd35a',open:()=>S.main>=6,hint:'Selesaikan Bab 1'},
  embun:{name:'Embun Pagi',c:'#7fdcff',open:()=>sideDone()>=3,hint:'Selesaikan 3 misi sampingan'},
  bintang:{name:'Debu Bintang',c:'#c46bff',open:()=>(S.deep||0)>=5,hint:'Capai lantai 5 ruang bawah tanah'},
  pelangi:{name:'Napas Pelangi',c:'#9dff8a',open:()=>(S.bestCombo||0)>=15,hint:'Capai combo x15'},
  arena:{name:'Cahaya Arena',c:'#ff4d6d',open:()=>Object.values(S.arena||{}).some(t=>t>=3),hint:'Menangkan Arena bos tingkat III'},
  bara:{name:'Bara Fajar',c:'#ff7a2a',open:()=>S.main>=11,hint:'Selesaikan Bab 2'}
};
const auraGlow=glow('#ffd35a',3.2,scene,.0);auraGlow.visible=false;
function appearanceView(){
  modal('Penampilan',[el('p','Aura mengelilingi pahlawan dan mewarnai tebasan. Buka dengan menyelesaikan tantangan.'),Object.assign(el('div',undefined,'list'),{}),btn('Kembali',settings,'main kembali')]);
  const l=$('modal').querySelector('.list');
  for(const id in AURAS){const a=AURAS[id],ok=a.open(),b=btn('',()=>{if(!ok)return;S.aura=id;paintGear();persist();appearanceView()},'choice');
    b.append(el('span',a.name+(S.aura===id||(!S.aura&&!id)?'  (dipakai)':'')),el('small',ok?(a.c?'Terbuka':'Tampilan bawaan'):'Terkunci: '+a.hint));b.disabled=!ok;b.style.opacity=ok?1:.74;l.append(b)}
}
const BADGES=[
  ['pertama','Langkah Pertama','Kalahkan satu musuh',()=>S.kills>=1],
  ['pemburu','Pemburu Gigih','Kalahkan 150 musuh',()=>S.kills>=150,()=>S.kills+'/150'],
  ['bab1','Penjaga Lentera','Selesaikan Bab 1',()=>S.main>=6],
  ['bab2','Penakluk Abu','Selesaikan Bab 2',()=>S.main>=11],
  ['tegar','Tak Pernah Tumbang','Selesaikan Bab 1 tanpa tumbang sekali pun',()=>S.main>=6&&!S.deaths],
  ['combo','Tangan Berapi','Capai combo x20',()=>(S.bestCombo||0)>=20,()=>(S.bestCombo||0)+'/20'],
  ['dalam','Penyelam Gelap','Capai lantai 10 ruang bawah tanah',()=>(S.deep||0)>=10,()=>(S.deep||0)+'/10'],
  ['sisi','Teman Warga','Selesaikan semua misi sampingan',()=>sideDone()>=Object.keys(SIDE).length],
  ['malam','Anak Malam','Kalahkan 25 musuh saat malam',()=>S.nightKills>=25,()=>S.nightKills+'/25'],
  ['empat','Empat Jalan','Mainkan keempat kelas',()=>Object.keys(S.used).length>=4,()=>Object.keys(S.used).length+'/4'],
  ['elit','Pemburu Elit','Kalahkan 10 musuh elit',()=>(S.elites||0)>=10,()=>(S.elites||0)+'/10'],
  ['arena','Juara Arena','Menangkan Arena bos tingkat III',()=>Object.values(S.arena||{}).some(t=>t>=3)],
  ['lvl','Matang','Capai level 15',()=>S.lvl>=15,()=>S.lvl+'/15']
];
const RANKS=[[0,'Pemula'],[3,'Penjelajah'],[6,'Penjaga'],[9,'Legenda']];
const badgeCount=()=>BADGES.filter(b=>S.badges[b[0]]).length;
const rankName=()=>RANKS.filter(r=>badgeCount()>=r[0]).pop()[1];
let badgeT=0;
function checkBadges(dt){
  badgeT-=dt;if(badgeT>0||!playing||S.done===undefined)return;badgeT=1.5;S.used[S.cls]=1;syncVillage();
  for(const b of BADGES)if(!S.badges[b[0]]&&b[3]()){S.badges[b[0]]=1;S.gold+=60;toast('Lencana: '+b[1]+'  (+60 koin)',3800);SFX.quest&&SFX.quest();persist()}
}
function badgesView(){
  modal('Lencana',[el('p','Peringkat: '+rankName()+'  ('+badgeCount()+'/'+BADGES.length+' lencana)'),Object.assign(el('div',undefined,'list'),{}),btn('Kembali',settings,'main kembali')]);
  const l=$('modal').querySelector('.list');
  for(const b of BADGES){const ok=!!S.badges[b[0]],row=el('div',undefined,'choice');row.append(el('span',(ok?'● ':'○ ')+b[1]),el('small',b[2]+(ok?'':(b[4]?'  ('+b[4]()+')':''))));row.style.opacity=ok?1:.78;l.append(row)}
}
/* ---------- arena bos: lawan ulang bos yang sudah dikalahkan ---------- */
const ARENA_TIERS=[['Tingkat I',1.5,1.1],['Tingkat II',2.2,1.25],['Tingkat III',3,1.45]];
const ARENA_BOSSES=[['akar',()=>S.main>1],['batu',()=>S.main>2],['ratu',()=>S.main>3],['raja',()=>S.main>5],['lahar',()=>S.main>8],['panglima',()=>S.main>9],['ratuabu',()=>S.main>10],['ksatriatulang',()=>S.main>14],['dewibayang',()=>S.main>17],['panglimapetir',()=>S.main>21],['rajabadai',()=>S.main>23]];
function arenaView(){
  const open=ARENA_BOSSES.filter(b=>b[1]()),out=dist(H.x,H.z,0,0)>=26&&!Dun&&!bossNow&&!R.wave&&!race;
  modal('Arena bos',[el('p',open.length?'Lawan ulang bos yang sudah kamu kalahkan dengan darah dan serangan lebih besar. Tidak ada koin yang hilang kalau tumbang, tetapi hadiahnya lebih kecil dari pertarungan cerita.':'Kalahkan bos pertama dulu untuk membuka arena.','hint'),
    el('p',out?'Pilih bos:':'Pergi ke luar desa dalam keadaan aman untuk memulai.','hint'),Object.assign(el('div',undefined,'list'),{}),btn('Kembali',settings,'main kembali')]);
  const l=$('modal').querySelector('.list');
  for(const[id] of open){const b=btn('',()=>arenaTier(id),'choice');b.append(el('span',KIND[id].name),el('small',(out?'':'Pergi ke luar desa dulu. ')+(S.arena[id]?'Terbaik: Tingkat '+'I'.repeat(S.arena[id]):'Belum pernah ditantang')));b.disabled=!out;l.append(b)}
}
function arenaTier(id){
  modal(KIND[id].name,[Object.assign(el('div',undefined,'list'),{}),btn('Kembali',arenaView,'main')]);
  const l=$('modal').querySelector('.list');
  ARENA_TIERS.forEach((t,i)=>{const b=btn('',()=>arenaStart(id,i+1),'choice');b.append(el('span',t[0]),el('small','Darah x'+t[1]+', luka x'+t[2]+(S.arena[id]>=i+1?'  (selesai)':'')));l.append(b)})
}
function arenaStart(id,tier){
  closeModal();const t=ARENA_TIERS[tier-1];let x=0,z=0,ok=false;
  for(let i=0;i<12&&!ok;i++){const a=H.face+i*.52*(i%2?1:-1),r=15;x=H.x+Math.sin(a)*r;z=H.z+Math.cos(a)*r;ok=walkable(x,z)&&dist(x,z,0,0)>24}
  if(!ok){x=H.x;z=H.z-12}
  const e=bossSpawn(id,x,z);e.arena=tier;e.dmgMul=t[2];e.hp=e.max=e.max*t[1];
}
function arenaWin(e){
  const id=e.type,tier=e.arena,k=e.kind,first=!(S.arena[id]>=tier),gold=Math.round(k.gold*(.4+.3*tier)*(first?2:1)),xp=Math.round(k.xp*.12*tier*(first?2:1));
  S.arena[id]=Math.max(S.arena[id]||0,tier);S.gold+=gold;gainXp(xp);if(first&&tier>=2)S.pots++;
  later(1.4,()=>{banner('Arena selesai',k.name+', Tingkat '+'I'.repeat(tier),'+'+gold+' koin   +'+xp+' XP'+(first&&tier>=2?'   +1 ramuan':''));persist()});
  clearEnemies('boss');hazards.forEach(h=>h.dmg=0);
}
const TALENTS={
  ksatria:[['sapu','Tebasan Menyapu','Jangkauan pedang +0,4 m'],['teguh','Tameng Teguh','Luka diterima -6%']],
  barbar:[['amuk','Amukan','Serang +8% saat darah di bawah separuh'],['bumi','Hentakan Dahsyat','Hentakan Bumi +25% lebih kuat'],['teguh','Kulit Batu','Luka diterima -6%']],
  penyihir:[['tembus','Bola Menembus','Bola api menembus semua musuh'],['ledak','Ledakan Beruntun','Setiap bola api meledak, bukan hanya yang berat'],['ideal','Fokus Tenang','Jarak ideal lebih lebar'],['jauh','Mata Jauh','Jangkauan +1,5 m']],
  pemanah:[['tembus','Panah Tembus','Setiap panah menembus musuh'],['ideal','Napas Panjang','Jarak ideal lebih lebar'],['jauh','Bidikan Jauh','Jangkauan +1,5 m'],['teguh','Jubah Ringan','Luka diterima -6%']]
};
const talentPool=()=>(TALENTS[S.cls]||TALENTS.ksatria).filter(t=>tal(t[0])<3);
const idealBand=()=>[.25-.08*tal('ideal'),.8+.06*tal('ideal')];
function choosePerk(){
  const tp=talentPool().sort(()=>Math.random()-.5)[0],pool=PERKS.slice().sort(()=>Math.random()-.5).slice(0,(tp?2:3)+(built('perpus')?1:0));
  if(tp)pool.push(['t_'+tp[0],'Bakat: '+tp[1]+(tal(tp[0])?' '+(tal(tp[0])+1):''),tp[2]]);
  modal('Naik ke level '+S.lvl,[el('p','Pilih satu berkah.'),Object.assign(el('div',undefined,'list'),{}),...[]]);
  const list=$('modal').querySelector('.list');
  pool.sort((a,b)=>(a[0][0]==='t')-(b[0][0]==='t')).forEach(([k,n,d])=>{const b=btn('',()=>{S.perks[k]=perk(k)+1;pendingPerks--;H.hp=stat.maxHp;closeModal();persist()},'choice');b.append(el('span',n),el('small',d));list.append(b)});
}
function hurt(dmg,from){
  if(H.inv>0||H.hp<=0||paused)return;
  const d=Math.max(1,Math.round(dmg*(1+.1*(nightK>.6?1:0))*(1-.06*tal('teguh'))*diff().dmg*(1-Math.min(.4,S.armUp*.07))*(1-(shield().guard||0))));H.hp-=d;H.inv=.55;if(combo>=3)toast('Combo x'+combo+' putus');combo=0;shake=Math.max(shake,.4);hitStop=Math.max(hitStop,.07);buzz(45);SFX.hurt();
  if(from&&shield().reflect&&!from.dead)damageEnemy(from,stat.atk*shield().reflect);
  floatText(H.x,height(H.x,H.z)+2.2,H.z,'-'+d,'#ff5d73');$('hurt').style.opacity=.7;setTimeout(()=>$('hurt').style.opacity=0,140);
  if(H.hp<=0)die();
}
function die(){const arena=bossNow&&bossNow.arena;if(!arena)S.deaths=(S.deaths||0)+1;
  H.hp=0;const lost=arena||(Run&&Run.daily)?0:Math.floor(S.gold*.1);S.gold-=lost;persist();
  modal('Kamu tumbang',[el('p','Lentera kecilmu membawamu pulang ke desa. '+(lost?'Kamu kehilangan '+lost+' koin.':'Koinmu aman.')),btn('Bangkit lagi',()=>{closeModal();if(Dun)dunClear();else failStage();H.x=0;H.z=7;H.hp=stat.maxHp;H.inv=2;enemies.slice().forEach(despawn);shots.forEach(s=>s.life=0);hazards.forEach(h=>h.t=99);h_dmgoff();persist()},'main')]);
}
function h_dmgoff(){hazards.forEach(h=>h.dmg=0)}
const atkRange=()=>Math.max(2,classOf().range+(weapon().rng||0)+(shield().rng||0)+tal('sapu')*.4+tal('jauh')*1.5);
/* serangan tetap bisa dilakukan, tapi hanya musuh yang terlihat di layar yang terkena */
let lastFrameAt=0,noEnemyT=0;const _pv=new THREE.Vector3();
function onScreen(e,m=1.04){_pv.set(e.x,height(e.x,e.z)+1,e.z).project(camera);return _pv.z<1&&Math.abs(_pv.x)<=m&&Math.abs(_pv.y)<=m}
function canHit(e){return performance.now()-lastFrameAt>400||onScreen(e)}
function nearestEnemy(range){let best=null,bd=range;for(const e of enemies){if(e.dead||!canHit(e))continue;const d=dist(H.x,H.z,e.x,e.z)-e.kind.r;if(d<bd){bd=d;best=e}}return best}
function attack(){
  if(!playing||paused||cine>0)return;if(H.atk.t<.68){H.queued=true;return}
  H.combo=H.comboT>0?(H.combo+1)%3:0;H.comboT=1;H.atk={t:0,combo:H.combo,done:false};ringT=1.4;
  const ranged=classOf().ranged;H.atk.cast=!!ranged;
  const e=nearestEnemy(atkRange()+(ranged?0:1.5));if(e){H.face=Math.atan2(e.x-H.x,e.z-H.z)}ranged?SFX.bolt():SFX.swing();
}
function strikeNow(){
  const c=classOf(),heavy=H.atk.combo===2,reach=atkRange()-.2+(heavy?.5:0),fx=Math.sin(H.face),fz=Math.cos(H.face),q=c.ranged;
  if(q){const R=atkRange(),t=nearestEnemy(R),d=t?dist(H.x,H.z,t.x,t.z):R*.5,[lo,hi]=idealBand(),k=d<R*lo?.85:d>R*hi?.9:1.1;/* jarak ideal: seperempat sampai 80% jangkauan */
    shoot(H.x+fx*.7,H.z+fz*.7,H.face,q.speed,weapon().fx||q.color,stat.atk*k*(heavy?1.6:1),true,q.size*(heavy?1.6:1),{sweet:k>1,arrow:q.arrow,splash:q.splash&&(heavy||tal('ledak')>0),pierce:(q.arrow&&heavy)||tal('tembus')>0,life:R/q.speed});return}
  for(const e of enemies.slice()){if(e.dead||!canHit(e))continue;const dx=e.x-H.x,dz=e.z-H.z,d=Math.hypot(dx,dz);
    if(d>reach+e.kind.r)continue;if(d>e.kind.r+.6&&(dx*fx+dz*fz)/d<(heavy?.25:.1))continue;
    damageEnemy(e,stat.atk*(heavy?1.7:1),dx/(d||1),dz/(d||1))}
  if(heavy){shockwave(H.x+fx*1.6,H.z+fz*1.6,'#ffbf47',2.4,.3);shake=Math.max(shake,.35);quake(H.x+fx,H.z+fz,H.face);launchAround(H.x+fx*1.8,H.z+fz*1.8,1.8,6)}
}
function spin(){
  if(!playing||paused||cine>0||H.cd.spin>0||S.lvl<2)return;H.cd.spin=6*stat.cdr;H.atk={t:0,combo:1,done:true,spin:true};H.inv=Math.max(H.inv,.3);SFX.skill1();
  const id=S.cls||'ksatria',sk=SKILL_FX[id]||SKILL_FX.ksatria;const fr={ksatria:4.6,barbar:5.2,penyihir:5.8,pemanah:4.6}[id];drama(1,.25);FX.push=.6;sk.spin(H.x,H.z,fr,H.face);later(.18,()=>{flash(sk.flashS,.45);launchAround(H.x,H.z,fr,9)});groundMark(H.x,H.z,fr*.9,sk.markS);
  if(id==='pemanah'){for(let n=0;n<14;n++)shoot(H.x,H.z,H.face+n/14*TAU,24,'#ffe9a8',stat.atk*1.7,true,.14,{arrow:true,pierce:true,life:.42});shockwave(H.x,H.z,'#ffe9a8',4,.35);return}
  const R0={ksatria:4.6,barbar:5.2,penyihir:5.8}[id],power={ksatria:2.1,barbar:2.4,penyihir:1.7}[id],col={ksatria:'#ffd35a',barbar:'#ff8a3c',penyihir:'#9fdcff'}[id];
  shockwave(H.x,H.z,col,R0+.4,.45);burst(H.x,height(H.x,H.z)+1,H.z,col,30,7);
  for(const e of enemies.slice()){if(!canHit(e))continue;const dx=e.x-H.x,dz=e.z-H.z,d=Math.hypot(dx,dz);if(d<R0+e.kind.r){damageEnemy(e,stat.atk*power,dx/(d||1),dz/(d||1));if(id==='penyihir'&&!e.kind.boss&&!e.dead){e.stagger=1.7;e.cool=2.2;e.kx=e.kz=0}}}
}
const hasBolt=()=>S.main>=2;
function bolt(){
  if(!playing||paused||cine>0||H.cd.bolt>0||!hasBolt())return;H.cd.bolt=3.5*stat.cdr;
  const e=nearestEnemy(18);if(e)H.face=Math.atan2(e.x-H.x,e.z-H.z);H.atk={t:0,combo:2,done:true,cast:true};SFX.skill2();
  const tx=e?e.x:H.x+Math.sin(H.face)*6,tz=e?e.z:H.z+Math.cos(H.face)*6;drama(1.1,.2);FX.push=.5;const id=S.cls||'ksatria',sk=SKILL_FX[id]||SKILL_FX.ksatria;later(.15,()=>{flash(sk.flash,.4);launchAround(tx,tz,3.5,8)});groundMark(tx,tz,2.8,sk.mark);
  const fx=Math.sin(H.face),fz=Math.cos(H.face),more=S.main>=4;
  if(id==='barbar'){const done=new Set();H.atk={t:0,combo:2,done:true};shake=Math.max(shake,.45);
    for(const[i,d] of[2,4.6,7.2].entries())later(i*.1,()=>{const x=H.x+fx*d,z=H.z+fz*d;shockwave(x,z,'#ff8a3c',2.7,.35);vfxRocks(x,z,2.7);burst(x,height(x,z)+.4,z,'#c99a5b',16,6);
      for(const f of enemies.slice())if(!f.dead&&!done.has(f)&&canHit(f)&&dist(x,z,f.x,f.z)<2.5+f.kind.r){done.add(f);damageEnemy(f,stat.atk*(more?2.4:1.9)*(1+.25*tal('bumi')));if(!f.kind.boss&&!f.dead){f.stagger=1;f.cool=1.6}}});return}
  if(id==='pemanah'){vfxPierce(H.x,H.z,H.face);for(let i=0,n=more?3:1;i<n;i++)shoot(H.x,H.z,H.face+(i-(n-1)/2)*.16,34,'#7dfff0',stat.atk*3,true,.24,{arrow:true,pierce:true});return}
  if(id==='penyihir'){vfxStarfall(tx,tz,more?5:3);for(let i=0,n=more?5:3;i<n;i++)shoot(H.x,H.z,H.face+(i-(n-1)/2)*.24,19,'#c9a8ff',stat.atk*1.25,true,.26,{splash:true});return}
  vfxSinar(tx,tz);const n=more?3:1;for(let i=0;i<n;i++)shoot(H.x,H.z,H.face+(i-(n-1)/2)*.22,20,'#ffd35a',stat.atk*1.6,true,.26);
}
function dodge(){
  if(!playing||paused||cine>0||H.cd.dodge>0)return;H.cd.dodge=classOf().dodge*stat.cdr;H.dash=.22;fovKick=1;H.inv=Math.max(H.inv,.38);
  const m=moveInput();if(m.l>.1){H.dx=m.x/m.l;H.dz=m.z/m.l;H.face=Math.atan2(H.dx,H.dz)}else{H.dx=Math.sin(H.face);H.dz=Math.cos(H.face)}SFX.dodge();playOne(hero,'Dodge_Forward',.34);
}
function potion(){
  if(!playing||paused)return;if(S.pots<=0){toast('Ramuan habis. Beli di Pak Bram.');return}if(H.hp>=stat.maxHp){toast('Darahmu masih penuh.');return}
  S.pots--;H.hp=Math.min(stat.maxHp,H.hp+stat.maxHp*.55);SFX.pick();burst(H.x,height(H.x,H.z)+1,H.z,'#52e3c6',24,4);persist();
}

/* ================= misi utama ================= */
let R={};/* kemajuan tahap aktif */
const timers=[];/* jeda memakai waktu permainan, ikut berhenti saat dijeda */
const later=(sec,fn)=>timers.push({sec,fn});
function updateTimers(dt){for(let i=timers.length-1;i>=0;i--){const t=timers[i];if((t.sec-=dt)<=0){timers.splice(i,1);t.fn()}}}
const MAIN=[
 {t:'Panggilan Sang Tetua',d:'Temui Nyai Sekar di dekat Lentera Agung.',at:()=>sekar,reward:[20,10]},
 {t:'Akar yang Murka',reward:[80,60],
  d:()=>R.boss?'Kalahkan Ratu Akar.':`Basmi Lendir Lumut di Hutan Kabut (${R.n||0}/6).`,
  at:()=>R.boss?{x:-72,z:8}:{x:-36,z:10}},
 {t:'Api Para Leluhur',reward:[140,90],
  d:()=>R.boss?'Kalahkan Penjaga Batu.':`Nyalakan 4 obor sesuai petunjuk patung (${brazierStep}/4).`,
  at:()=>R.boss?{x:62,z:-12}:statue},
 {t:'Anak di Tengah Salju',reward:[220,120],
  d:()=>R.boss?'Kalahkan Ratu Salju.':R.found?'Antar Dimas ke kemah berapi unggun.':'Cari Dimas, anak yang hilang di Puncak Beku.',
  at:()=>R.boss?{x:0,z:-76}:R.found?{x:6,z:-46}:{x:-30,z:-74}},
 {t:'Malam Pengepungan',reward:[260,150],
  d:()=>R.wave?`Lindungi Lentera Agung. Gelombang ${R.wave}/3, lentera ${Math.max(0,Math.ceil(R.lhp))}%.`:'Kembali ke Nyai Sekar dan bersiap.',
  at:()=>R.wave?{x:0,z:0}:sekar},
 {t:'Gerhana Terakhir',reward:[600,500],d:()=>'Hadapi Raja Gerhana di kaki menara selatan.',at:()=>({x:0,z:66})}
];
function crystalCount(){return clamp(S.main-1,0,3)}
function completeMain(){
  const q=MAIN[S.main];S.gold+=q.reward[1];S.main++;R={};SFX.quest();banner('Misi selesai',q.t,'+'+q.reward[0]+' XP   +'+q.reward[1]+' koin');gainXp(q.reward[0]);
  const prize=gearBy(d=>d.stage===(q===MAIN[5]?5:S.main-1));if(prize&&ownsGear(prize[0]==='wpn'?WEAPONS:SHIELDS,prize[1]))newGear(...prize,4.6);
  if(S.main>=2&&S.main<=4){const names=['Bara Api','Bara Surya','Bara Es'];toast(names[S.main-2]+' kembali ke Lentera Agung',4000)}
  if(S.main===2)setTimeout(()=>toast('Jurus baru: '+classOf().s2,3200),4100);
  persist();setupStage();
}
function setupStage(){
  R={};clearEnemies('quest');clearEnemies('boss');clearTag('child');if(child){scene.remove(child.rig.g);child=null}
  brazierStep=0;braziers.forEach(b=>{b.lit=S.main>2;b.f.visible=b.lit});
  if(S.main===3){const r=character('rogue',{tint:'#ffd9c4',scale:.64,hide:WPN});r.g.position.set(-30,height(-30,-74),-74);scene.add(r.g);child={rig:r,x:-30,z:-74}}
  const p=S.prog;if(p&&p.main===S.main){
    if(S.main===1){R.n=p.n;R.boss=p.boss}
    if(S.main===2){R.boss=p.boss;brazierStep=p.boss?4:p.br;for(let i=0;i<brazierStep;i++){const b=braziers[BR_ORDER[i]];b.lit=true;b.f.visible=true}}
    if(S.main===3&&child){R.found=p.found;R.home=p.home;R.boss=p.boss||p.home;if(p.found){child.x=p.cx;child.z=p.cz;child.rig.g.position.set(child.x,height(child.x,child.z),child.z)}}
  }
  abuSetup();b3Setup();b4Setup();
}
let child=null;
const EPITHET={akar:'Pelindung Bara Api',batu:'Pelindung Bara Surya',ratu:'Pelindung Bara Es',raja:'Sang Pemadam Cahaya'};
function bossSpawn(type,x,z){const e=spawn(type,x,z,{tag:'boss',aggro:22});bossNow=e;SFX.boom();cine=2.2;$('toast').textContent='';cineTarget=e;releaseInput();
  e.face=Math.atan2(H.x-x,H.z-z);e.rig.g.rotation.y=e.face;const c=$('cine');c.querySelector('b').textContent=KIND[type].name;c.querySelector('span').textContent=EPITHET[type];c.classList.add('on');$('hud').classList.add('cine');shockwave(x,z,KIND[type].color,10,.9);return e}
function failStage(){bossNow=null;const t=S.main;setupStage();if(t===3)toast('Dimas menunggu di salju. Coba lagi.')}
function onKill(e){
  if(e.arena){arenaWin(e);return}
  coachKill(e);abuKill(e);b3Kill(e);b4Kill(e);
  if(e.tag==='boss'&&!R.won){
    const stage={akar:1,batu:2,ratu:3,raja:5}[e.type]||e.kind.stage;
    if(stage===S.main){R.won=true;if(e.kind.final||e.type==='raja'){S.kings=S.kings||{};S.kings[e.type]=1;later(.6,()=>{toast(e.kind.name+' tumbang! Batas level naik ke '+levelCap(),3800);gainXp(0)})}clearEnemies('quest');hazards.forEach(h=>h.dmg=0);
      if(e.type==='raja'){S.done=true;later(1.2,()=>{completeMain();later(2.6,ending)})}else if(e.kind.final)later(1.2,()=>{completeMain();later(2.6,e.type==='ratuabu'?abuEnding:e.type==='rajabadai'?badaiEnding:mistisEnding)});else later(.9,completeMain)}
  }
  if(S.main===1&&e.type==='lumut'&&!R.boss&&e.tag!=='dun'){R.n=(R.n||0)+1;if(R.n>=6){R.boss=true;bossSpawn('akar',-72,8)}persist()}
  if(S.side.wolf&&S.side.wolf.state===1&&e.type==='serigala')S.side.wolf.n=Math.min(8,S.side.wolf.n+1);
}
function updateStory(dt){
  coachTick(dt);abuStory();b3Story(dt);b4Story(dt);const m=S.main;if(R.won)return;
  if(m===1&&R.n>=6&&!bossNow&&!enemies.some(e=>e.type==='akar')&&dist(H.x,H.z,-72,8)<30){R.boss=true;bossSpawn('akar',-72,8)}
  if(m===2&&R.boss&&!enemies.some(e=>e.type==='batu')&&dist(H.x,H.z,62,-12)<26)bossSpawn('batu',62,-14);
  if(m===3&&child){
    if(!R.found&&dist(H.x,H.z,child.x,child.z)<4){R.found=true;persist();talk('Dimas',['Kakak! Aku tersesat waktu mengejar cahaya biru.','Kakinya dingin semua... antar aku ke api unggun, ya.'],[['Ayo pulang',()=>{spawn('hantu',-18,-66,{tag:'quest',aggro:30});spawn('hantu',-22,-54,{tag:'quest',aggro:30})}]])}
    else if(R.found&&!R.home){const d=dist(H.x,H.z,child.x,child.z);let sp=0;
      if(d>2.4&&d<22){const a=Math.atan2(H.x-child.x,H.z-child.z);sp=Math.min(6.4,d*2);const px=child.x,pz=child.z;tryMove(child,Math.sin(a)*sp*dt,Math.cos(a)*sp*dt,.3);child.rig.g.rotation.y=a;
          child.stuck=Math.hypot(child.x-px,child.z-pz)<sp*dt*.3?(child.stuck||0)+dt:0;if(child.stuck>1.2){child.x=H.x-Math.sin(H.face)*1.4;child.z=H.z-Math.cos(H.face)*1.4;collide(child,.3);child.stuck=0}}
      animHumanoid(child.rig,T,sp);
      if(dist(child.x,child.z,6,-48)<7){R.home=true;clearEnemies('quest');persist();talk('Dimas',['Hangat... terima kasih, Kakak!','Tadi aku lihat ratu berjubah es di utara. Dia memeluk sesuatu yang bersinar.'],[['Aku akan ke sana',()=>{R.boss=true;persist()}]])}
    }else animHumanoid(child.rig,T,0);
    child.rig.g.position.set(child.x,height(child.x,child.z),child.z);
  }
  if(m===3&&R.boss&&!enemies.some(e=>e.type==='ratu')&&dist(H.x,H.z,0,-76)<24)bossSpawn('ratu',0,-78);
  if(m===4&&R.wave){
    const left=enemies.filter(e=>e.tag==='quest'&&!e.dead).length;
    if(!left){R.gap=(R.gap||0)+dt;if(R.gap>2){R.gap=0;if(R.wave>=3){R.wave=0;completeMain()}else{R.wave++;spawnWave()}}}
    if(R.lhp<=0){toast('Lentera padam! Bicara lagi dengan Nyai Sekar.',3500);R={};clearEnemies('quest')}
  }
  if(m===5&&!enemies.some(e=>e.type==='raja')&&!S.done&&dist(H.x,H.z,0,66)<14){R.boss=true;talk('Raja Gerhana',['Tiga Bara kecil... dan kamu pikir itu cukup?','Tuanku menjanjikan malam yang tak berujung. Aku hanya pelayannya.','Akan kupadamkan semuanya, mulai dari lenteramu.'],[['Kita lihat saja',()=>bossSpawn('raja',0,72)]])}
}
function spawnWave(){
  const set=[null,[['lumut',5],['serigala',2]],[['serigala',4],['kumbang',3]],[['bayang',4],['hantu',2]]][R.wave];let i=0;const total=set.reduce((a,s)=>a+s[1],0);
  for(const[t,n] of set)for(let j=0;j<n;j++){const a=i++/total*TAU+R.wave;spawn(t,Math.sin(a)*19,Math.cos(a)*19,{tag:'quest',goal:{x:0,z:0},aggro:6})}
  toast('Gelombang '+R.wave+' datang!');SFX.boom();
}
function ending(){
  modal('Fajar di Lembah Surya',[el('p','Raja Gerhana sirna. Lentera Agung menyala penuh dan pagi kembali ke lembah.'),el('p',`Kamu mencapai level ${S.lvl}. Peti ditemukan ${S.chests.length} dari ${CHESTS.length}. Misi sampingan selesai ${Object.values(S.side).filter(s=>s.state===2).length} dari ${Object.keys(SIDE).length}.`),el('p','Di antara sisa Raja Gerhana, kamu memungut serpihan cap hitam berbentuk lentera padam. Di langit timur, sebuah retakan merah belum menutup. Temui Nyai Sekar.'),
    btn('Lanjut menjelajah',closeModal,'main')]);
}

/* ================= misi sampingan ================= */
const SIDE={
  jamur:{t:'Ramuan Jamur Cahaya',need:5,d:s=>`Kumpulkan jamur bercahaya di hutan (${s.n}/5).`,at:s=>s.n>=5?kirana:items.find(i=>i.tag==='mush')||kirana},
  bijih:{t:'Bijih untuk Tempaan',need:4,d:s=>`Kumpulkan bijih surya di reruntuhan (${s.n}/4).`,at:s=>s.n>=4?bram:items.find(i=>i.tag==='ore')||bram},
  wolf:{t:'Perburuan Serigala',need:8,d:s=>`Kalahkan Serigala Kabut (${s.n}/8).`,at:s=>s.n>=8?bram:{x:-64,z:20}},
  kurir:{t:'Lari Sang Kurir',need:6,d:s=>race?`Lewati cincin cahaya (${race.i}/6).`:'Bicara lagi dengan Tono untuk mencoba.',at:()=>race?{x:CP[race.i][0],z:CP[race.i][1]}:tono}
};
const MUSH=[[-40,20],[-52,6],[-66,-18],[-74,24],[-46,-22]],ORE=[[48,-8],[74,-10],[78,18],[50,28]];
function placeSideItems(){
  clearTag('mush');clearTag('ore');abuItems();b3Items();b4Items();
  const j=S.side.jamur,b=S.side.bijih;
  if(j&&j.state===1)MUSH.slice(j.n).forEach(([x,z])=>item('mush',x,z,mushParts,'#52e3c6',{auto:true}));
  if(b&&b.state===1)ORE.slice(b.n).forEach(([x,z])=>item('ore',x,z,oreParts,'#ff9a4a',{auto:true}));
}
const CP=[[0,24],[-26,6],[-6,-28],[18,-18],[30,4],[5,11]];
let race=null;const cpRing=new THREE.Mesh(new THREE.TorusGeometry(2,.18,8,36),emissive('#52e3c6',2.4));cpRing.visible=false;scene.add(cpRing);
function startRace(){race={i:0,t:55};toast('Lari!');cpRing.visible=true;placeRing()}
function placeRing(){const[x,z]=CP[race.i];cpRing.position.set(x,height(x,z)+2,z)}
function updateRace(dt){
  const tm=$('timer');if(!race){tm.hidden=true;cpRing.visible=false;return}
  race.t-=dt;tm.hidden=false;tm.textContent=Math.ceil(race.t)+' dtk';cpRing.rotation.y+=dt*2;
  const[x,z]=CP[race.i];if(dist(H.x,H.z,x,z)<2.6){race.i++;SFX.pick();burst(x,height(x,z)+2,z,'#52e3c6',20,5);
    if(race.i>=CP.length){race=null;const s=S.side.kurir;s.state=2;S.gold+=120;S.pots+=2;banner('Antaran selesai tepat waktu',SIDE.kurir.t,'+90 XP   +120 koin   +2 ramuan');SFX.quest();gainXp(90);persist();return}placeRing()}
  if(race.t<=0){race=null;toast('Waktu habis. Coba lagi lewat Tono.')}
}
function accept(id){S.side[id]={state:1,n:0};SFX.quest();toast('Misi baru: '+SIDE[id].t);placeSideItems();persist()}
function turnIn(id,xp,gold,extra){S.side[id].state=2;S.gold+=gold;extra&&extra();SFX.quest();banner('Misi sampingan selesai',SIDE[id].t,'+'+xp+' XP   +'+gold+' koin');gainXp(xp);persist()}

function shop(){
  const disc=built('pasar')?.85:1,rows=[['Ramuan penyembuh',`Pulihkan setengah darah. Kamu punya ${S.pots}.`,Math.round(25*disc),()=>S.pots++,true],
    ['Asah pedang',`Serang +6. Tingkat ${S.atkUp}/5.`,Math.round((60+S.atkUp*60)*disc),()=>S.atkUp++,S.atkUp<5],
    ['Tempa zirah',`Darah +30, luka berkurang. Tingkat ${S.armUp}/5.`,Math.round((70+S.armUp*60)*disc),()=>S.armUp++,S.armUp<5]];
  const list=el('div',undefined,'list');
  rows.forEach(([n,d,price,buy,ok])=>{const r=el('div',undefined,'item'),l=el('div');l.append(el('b',n),el('small',d));const b=btn(ok?price+' koin':'Maksimal',()=>{S.gold-=price;buy();SFX.coin();persist();shop()},'main');b.disabled=!ok||S.gold<price;r.append(l,b);list.append(r)});
  modal('Bengkel Pak Bram',[el('p','Koinmu: '+S.gold),list,el('p',''),btn('Tutup',closeModal)]);
}
function interactNpc(n){
  if(b4Talk(n)||b3Talk(n)||abuTalk(n))return;
  if(n===sekar){
    if(S.main===0)talk(n.name,['Akhirnya kamu bangun, Penjaga. Lihat langit itu. Lentera Agung sudah pecah.','Tiga Bara cahayanya dicuri. Yang pertama tersembunyi di Hutan Kabut, di barat.','Lendir Lumut berkeliaran di sana. Bersihkan mereka, dan pelindung Bara akan menampakkan diri.'],[['Aku siap',completeMain]]);
    else if(S.main===4&&!R.wave)talk(n.name,['Tiga Bara sudah kembali, tapi Raja Gerhana merasakannya.','Pasukannya akan menyerbu desa malam ini. Jangan biarkan Lentera padam!'],[['Mulai bertahan',()=>{R={wave:1,lhp:100,gap:0};spawnWave()}],['Bersiap dulu']]);
    else talk(n.name,[['',  'Hutan Kabut ada di barat. Tekan dan serang berturut-turut untuk tebasan ketiga yang berat.','Di reruntuhan timur, patung tua menyimpan urutan api. Dengarkan baik-baik.','Puncak Beku ada di utara. Berguling saat lingkaran merah muncul.','','Menara Gerhana di selatan. Bawa ramuan yang cukup.','Lembah ini hidup lagi berkat kamu.'][S.main]||'Berhati-hatilah.']);
  }else if(n===bram){
    const q=S.side.bijih,w=S.side.wolf;
    if(q&&q.state===1&&q.n>=4)talk(n.name,['Bijih surya asli! Sini pedangmu, kutempa ulang.'],[['Terima hadiah',()=>turnIn('bijih',110,40,()=>S.atkUp++)]]);
    else if(w&&w.state===1&&w.n>=8)talk(n.name,['Jalan hutan aman lagi. Ini upahmu.'],[['Terima hadiah',()=>turnIn('wolf',130,160)]]);
    else{const c=[['Belanja',shop]];if(!q)c.push(['Misi: bijih surya',()=>accept('bijih')]);if(!w)c.push(['Misi: serigala',()=>accept('wolf')]);c.push(['Pamit']);talk(n.name,['Mau tempa senjata, beli ramuan, atau cari kerja?'],c)}
  }else if(n===kirana){
    const q=S.side.jamur;
    if(!q)talk(n.name,['Persediaan ramuanku menipis. Bisa carikan lima jamur bercahaya di hutan?'],[['Terima',()=>accept('jamur')],['Nanti saja']]);
    else if(q.state===1&&q.n>=5)talk(n.name,['Cantik sekali sinarnya. Ambil ramuan ini.'],[['Terima hadiah',()=>turnIn('jamur',90,30,()=>S.pots+=4)]]);
    else talk(n.name,[q.state===1?'Jamurnya bersinar kehijauan, mudah terlihat di hutan.':'Jaga dirimu baik-baik, Penjaga.']);
  }else if(n===tono){
    const q=S.side.kurir;
    if(q&&q.state===2)talk(n.name,['Larimu kencang sekali! Aku masih pegal melihatnya.']);
    else talk(n.name,['Berani adu cepat? Lewati enam cincin cahaya dalam 55 detik.'],[['Mulai',()=>{S.side.kurir={state:1,n:0};startRace()}],['Nanti saja']]);
  }
}
function markNpcs(){
  const s=S.side,st=id=>s[id]?s[id].state:0,ready=(id,n)=>s[id]&&s[id].state===1&&s[id].n>=n;
  setMark(sekar,(S.main===0||(S.main===4&&!R.wave))?'!':null);
  setMark(bram,ready('bijih',4)||ready('wolf',8)?'?':(!s.bijih||!s.wolf)&&S.main>0?'!':null);
  setMark(kirana,ready('jamur',5)?'?':!s.jamur&&S.main>0?'!':null);
  setMark(tono,st('kurir')<2&&!race&&S.main>0?'!':null);
  abuMarks();b3Marks();b4Marks();
}
let near=null,inFight=false;
function findNear(){
  near=null;if(!playing||paused)return;
  near=dunNear()||abuNear()||b3Near()||b4Near()||null;if(near||Dun)return;
  const plot=nearProject();if(plot){near={label:'Bangun '+plot.name,fn:()=>projectMenu(plot)};return}
  for(const n of npcs)if(dist(H.x,H.z,n.x,n.z)<2.8){near={label:'Bicara: '+n.name.split(',')[0],fn:()=>interactNpc(n)};return}
  for(const it of items)if(!it.auto&&dist(H.x,H.z,it.x,it.z)<2.4){near={label:it.label,fn:()=>openChest(it)};return}
  if(S.main===2&&!R.boss){
    if(dist(H.x,H.z,statue.x,statue.z)<3.2){near={label:'Baca prasasti',fn:()=>talk('Patung Surya',['"Api pertama menyambut fajar di Timur.','Lalu ia berjalan ke Barat tempat senja, naik ke Selatan, dan beristirahat di Utara."'])};return}
    for(let i=0;i<4;i++){const b=braziers[i];if(!b.lit&&dist(H.x,H.z,b.x,b.z)<2.6){near={label:'Nyalakan obor '+b.n,fn:()=>lightBrazier(i)};return}}
  }
}
function lightBrazier(i){
  const b=braziers[i];
  if(BR_ORDER[brazierStep]===i){b.lit=true;b.f.visible=true;brazierStep++;SFX.pick();burst(b.x,height(b.x,b.z)+2,b.z,'#ff8a2a',24,4);
    if(brazierStep===4){R.boss=true;SFX.quest();toast('Tanah bergetar...')}persist()}
  else{toast('Urutan salah. Api padam dan penjaga terbangun!');brazierStep=0;braziers.forEach(x=>{x.lit=false;x.f.visible=false});SFX.hurt();
    spawn('kumbang',b.x+4,b.z+2,{tag:'quest',aggro:20});spawn('kumbang',b.x-4,b.z-2,{tag:'quest',aggro:20})}
}
function openChest(it){S.chests.push(it.i);const g=40+it.i*10;S.gold+=g;S.pots++;SFX.coin();burst(it.x,height(it.x,it.z)+1,it.z,'#ffd35a',36,6);toast(`Peti: +${g} koin, +1 ramuan (${S.chests.length}/${CHESTS.length})`);removeItem(it);const g2=gearBy(d=>d.chest===it.i);if(g2)newGear(...g2);gainXp(25);persist()}
function interact(){if(near&&!paused){const f=near.fn;near=null;f()}}

/* ================= tas & pengaturan ================= */
function switchClass(id){const k=H.hp/stat.maxHp;S.cls=id;setHero(id);H.hp=stat.maxHp*k;H.atk={t:1,combo:0};H.queued=false;
  burst(H.x,height(H.x,H.z)+1,H.z,'#ffd35a',30,5);shockwave(H.x,H.z,'#ffd35a',3,.4);SFX.level();toast('Kamu sekarang '+classOf().name+'.');persist()}
function gearMenu(){
  const locked=!!bossNow,see=el('img',undefined,'look');see.alt='Tampilan '+classOf().name+' dengan perlengkapan sekarang';see.src=heroShot();
  const sum=el('p',`Serang ${stat.atk}, tahan ${Math.round((shield().guard||0)*100)}%, kritis ${Math.round(stat.crit*100)}%.`,'skills');
  const group=(slot,T,title)=>{const box=el('div',undefined,'gear');box.append(el('h3',title));
    for(const id in T){const d=T[id],have=ownsGear(T,id),b=btn('',()=>{equip(slot,id);const y=$('modal').firstElementChild.scrollTop;gearMenu();const c=$('modal').firstElementChild;c.scrollTop=y;const f=c.querySelector(`[data-g="${slot}${id}"]`);f&&f.focus({preventScroll:true})},'kit');
      b.dataset.g=slot+id;b.disabled=!have||locked;b.setAttribute('aria-pressed',(S[slot]||'')===id);
      const pic=el('i'),txt=el('span');
      if(have&&(slot==='wpn'||d.mesh)){const img=el('img');img.alt='';const a=ARMS[S.cls];img.src=slot==='wpn'?gearThumb(a.src,armName(S.cls,d),d,true):gearThumb('knight',d.mesh,d,false);pic.append(img)}
      txt.append(el('b',have?d.name:'Belum ditemukan'),el('small',have?d.desc:d.from+'.'));b.append(pic,txt);box.append(b)}
    return box};
  modal('Perlengkapan',[see,sum,group('wpn',WEAPONS,'Senjata'),group('shd',SHIELDS,'Perisai'),...(locked?[el('p','Tidak bisa diganti saat melawan penjaga.','hint')]:[]),btn('Selesai',closeModal,'main')]);
}
function bag(){
  const list=el('div',undefined,'list');
  const add=(n,d,tag)=>{const r=el('div',undefined,'item'),l=el('div');l.append(el('b',n),el('small',d));r.append(l);if(tag)r.append(el('small',tag));list.append(r)};
  const sp=rajaTumbang();if(sp)add('Serpihan Cap Pemadam',sp+' dari 4 serpihan terkumpul. Cap itu milik Sang Pemadam, sosok berjubah yang mencuri Tiga Bara.','Cerita');
  const q=MAIN[S.main];if(q)add(q.t,typeof q.d==='function'?q.d():q.d,'Utama');else add('Cerita tamat','Lembah Surya sudah damai.','Utama');
  for(const id in SIDE){const s=S.side[id];if(s)add(SIDE[id].t,s.state===2?'Selesai':SIDE[id].d(s),'Sampingan')}
  add('Peti harta',`Ditemukan ${S.chests.length} dari ${CHESTS.length}`);
  const inVillage=dist(H.x,H.z,0,0)<23&&!R.wave&&!race&&!bossNow;
  add(classOf().name,(LANG==='en'?`Level ${S.lvl}, attack ${stat.atk}, health ${stat.maxHp}, crit ${Math.round(stat.crit*100)}%`:`Level ${S.lvl}, serang ${stat.atk}, darah ${stat.maxHp}, kritis ${Math.round(stat.crit*100)}%`));
  add('Bara',`${crystalCount()} dari 3 sudah kembali`);
  const swap=btn('Ganti pahlawan',()=>pickClass(S.cls,switchClass,'Ganti pahlawan'));swap.disabled=!inVillage;swap.className='wide';
  const kit=btn('Perlengkapan: '+(S.wpn?weapon().name:'bawaan'),gearMenu);kit.className='wide';
  const pal=btn('Pendamping: '+(S.pet?PETS[S.pet].name:'tidak ada'),petMenu);pal.className='wide';
  add('Desa',`${S.built.length} dari ${PROJECTS.length} bangunan. Ruang bawah tanah: lantai ${S.deep}.`);
  modal('Catatan petualang',[list,kit,pal,el('p',inVillage?'Level, koin, dan misi tetap sama saat berganti.':'Ganti pahlawan hanya bisa di desa saat aman.','hint'),swap,btn('Tutup',closeModal,'main')]);
}
function talentsView(){
  const rows=(TALENTS[S.cls]||[]).map(([k,n,d])=>{const b=el('div',undefined,'choice');b.append(el('span',n+'  '+'●'.repeat(tal(k))+'○'.repeat(3-tal(k))),el('small',d));return b});
  modal('Bakat '+classOf().name,[el('p','Satu bakat baru ditawarkan setiap naik level. Tiap bakat bisa dipilih sampai tiga kali.'),Object.assign(el('div',undefined,'list'),{}),btn('Kembali',settings,'main kembali')]);
  $('modal').querySelector('.list').append(...rows);
}
function keysView(){
  const c=classOf(),R=(k,d)=>{const r=el('div',undefined,'keyrow'),a=el('div');k.forEach(x=>a.append(el('kbd',x)));r.append(a,el('span',d));return r};
  modal('Kontrol keyboard dan mouse',[Object.assign(el('div',undefined,'list'),{}),btn('Kembali',settings,'main kembali')]);
  $('modal').querySelector('.list').append(R(['W','A','S','D'],'Berjalan (tombol panah juga bisa)'),R(['J'],'Serang. Klik kiri mouse sama, tahan untuk terus menyerang'),R(['K'],c.s1+' (jurus 1, terbuka di level 2)'),R(['L'],c.s2+' (jurus 2)'),
    R(['Klik kanan'],'Jurus 1, atau jurus 2 bila jurus 1 belum siap'),R(['Spasi'],'Berguling'),R(['E'],'Bicara atau berinteraksi'),R(['Q'],'Minum ramuan'),R(['I'],'Tas dan misi'),R(['R'],'Amukan Lentera (saat bar amarah penuh)'),R(['M'],'Peta'),R(['Esc'],'Pengaturan'),R(['Geser mouse','Roda'],'Putar kamera, dekatkan atau jauhkan'));
}
function settings(){
  modal('Pengaturan',[el('p','Permainan tersimpan otomatis.'),Object.assign(el('div',undefined,'list'),{}),el('p',''),btn('Kembali bermain',closeModal,'main')]);
  const l=$('modal').querySelector('.list');
  l.append(btn('Suara: '+(soundOn?lg('menyala','on'):lg('mati','off')),()=>{soundOn=!soundOn;savePrefs();settings()}),
    btn('Suara bermasalah? Nyalakan ulang',()=>{soundOn=true;savePrefs();bangunUlang();setTimeout(()=>{SFX.pick();settings()},400)}),
    btn('Volume: '+Math.round(VOLS[volIdx]*100)+'%',()=>{setVol((volIdx+1)%VOLS.length);savePrefs();SFX.pick();settings()}),
    btn('Grafis: '+(LANG==='en'?{auto:'auto',ultra:'ultra',tinggi:'high',sedang:'medium',ringan:'low'}[quality]:QNAME[quality]),()=>{setQuality(QKEYS[(QKEYS.indexOf(quality)+1)%QKEYS.length]);settings()}),
    btn('Jarak pandang: '+camCfg().n,()=>{camMode=camMode==='luas'?'sedang':camMode==='sedang'?'dekat':'luas';camDist=1;savePrefs();settings()}),
    btn('Penghitung FPS: '+(showFps?lg('tampil','shown'):lg('sembunyi','hidden')),()=>{showFps=!showFps;savePrefs();settings()}),
    btn('Kesulitan: '+(LANG==='en'?{santai:'easy',normal:'normal',tantangan:'hard'}[diff().name]:diff().name),()=>{const k=Object.keys(DIFF);S.diff=k[(k.indexOf(S.diff||'normal')+1)%3];for(const e of enemies){const r=e.hp/e.max;e.max=e.kind.hp*diff().hp;e.hp=e.max*r}persist();settings()}),
    btn(LANG==='en'?'Language: English (tap for Indonesia)':'Bahasa: Indonesia (ketuk untuk English)',()=>{ubahBahasa();SFX.pick();settings()}),
    btn('Bakat pahlawan',talentsView),btn('Kontrol keyboard',keysView),btn('Penampilan',appearanceView),btn('Lencana',badgesView),btn('Arena bos',arenaView),
    ...(canInstall()?[btn('Pasang di layar utama',installApp)]:[]),
    btn('Kembali ke desa',()=>{closeModal();dunClear();if(race)race=null;H.x=0;H.z=7;toast('Kembali ke Desa Lentera')}));
}
const QKEYS=['auto','ultra','tinggi','sedang','ringan'],QNAME={auto:'otomatis',ultra:'ultra',tinggi:'tinggi',sedang:'sedang',ringan:'ringan'},PREF=KEY+'-pref';
let showFps=false,camMode='luas';
const CAMS={luas:{n:'Luas',d:[22,25],h:[.88,.74],r:[.52,.66],fov:[40,50],z:[.75,1.35]},sedang:{n:'Sedang',d:[15.5,18],h:.67,r:.74,fov:[44,56],z:[.65,1.5]},dekat:{n:'Dekat',d:[11.5,13.5],h:.6,r:.8,fov:[44,56],z:[.65,1.5]}};
const camCfg=()=>CAMS[camMode]||CAMS.luas,camFov=()=>camCfg().fov[camera.aspect<1?1:0];
function savePrefs(){try{localStorage.setItem(PREF,JSON.stringify({quality,showFps,camMode,soundOn,vol:volIdx,autoTier:fps.tier,autoDropped:fps.dropped,noUltra:fps.noUltra,hq:fps.ultra?1:(HQ&&!fps.noUltra?1:0)}))}catch(e){}$('fps').hidden=!showFps}
function setQuality(q){quality=q;fps.dropped=false;fps.slow=fps.calm=0;fps.wait=2;fps.tier=autoStart();fps.ultra=false;fps.up=0;applyQ();savePrefs();if(q==='ultra'&&!HQ)toast(LANG==='en'?'Reload the game to enable high-poly models':'Muat ulang game untuk mengaktifkan model high-poly')}
const qTier=q=>q==='auto'?fps.tier:{ultra:0,tinggi:0,sedang:1,ringan:2}[q];
function applyQ(){ultra=quality==='ultra'||(quality==='auto'&&fps.ultra&&fps.tier===0);applyTier(qTier(quality))}
function loadPrefs(){let p=null;try{p=JSON.parse(localStorage.getItem(PREF))}catch(e){}
  if(p){showFps=!!p.showFps;if(CAMS[p.camMode])camMode=p.camMode;soundOn=p.soundOn!==false;if(Number.isInteger(p.vol)&&p.vol>=0&&p.vol<VOLS.length)volIdx=p.vol;if(QKEYS.includes(p.quality))quality=p.quality}
  if(p&&[0,1,2].includes(p.autoTier)){fps.tier=p.autoTier;fps.dropped=!!p.autoDropped}
  if(p)fps.noUltra=!!p.noUltra;
  applyQ();$('fps').hidden=!showFps}

/* ================= masukan ================= */
const keys={},stick={x:0,z:0,id:null};let camYaw=0,camDist=1,drag=null,pinch=0;const touches=new Map();
let press=null;
function releaseInput(){press=null;for(const k in keys)keys[k]=false;stick.id=null;stick.x=stick.z=0;$('knob').style.transform='';touches.clear();drag=null}
function moveInput(){
  let x=stick.x,z=stick.z;
  if(keys.KeyW||keys.ArrowUp)z-=1;if(keys.KeyS||keys.ArrowDown)z+=1;if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1;
  const l=Math.min(1,Math.hypot(x,z)),n=Math.hypot(x,z)||1;x=x/n*l;z=z/n*l;
  const c=Math.cos(camYaw),s=Math.sin(camYaw);return{x:x*c+z*s,z:-x*s+z*c,l};
}
addEventListener('keydown',e=>{
  if(e.code==='Escape'&&playing){if(!$('modal').hidden&&!pendingPerks&&H.hp>0)closeModal();else if(!paused)settings();return}
  if(paused||!playing)return;keys[e.code]=true;
  if(!e.repeat){({KeyJ:attack,KeyK:spin,KeyL:bolt,Space:dodge,KeyE:interact,KeyQ:potion,KeyI:bag,KeyR:ultimate}[e.code]||(()=>{}))()}
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',releaseInput);
const stickEl=$('stick');
function stickMove(e){const r=stickEl.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.36),dy=(e.clientY-r.top-r.height/2)/(r.height*.36),l=Math.hypot(dx,dy),k=l>1?1/l:1;
  stick.x=dx*k;stick.z=dy*k;$('knob').style.transform=`translate(${stick.x*r.width*.34}px,${stick.z*r.height*.34}px)`}
stickEl.onpointerdown=e=>{stick.id=e.pointerId;stickEl.setPointerCapture(e.pointerId);stickMove(e)};
stickEl.onpointermove=e=>{if(e.pointerId===stick.id)stickMove(e)};
stickEl.onpointerup=stickEl.onpointercancel=()=>{stick.id=null;stick.x=stick.z=0;$('knob').style.transform=''};
/* mouse: klik = serang, tahan = serang terus, geser = putar kamera; klik kanan = jurus */
canvas.onpointerdown=e=>{const mouse=e.pointerType==='mouse';if(mouse&&e.button!==0)return;
  if(mouse)press={x:e.clientX,y:e.clientY,t:0,drag:false,held:false};
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);pinch=0};
canvas.onpointerup=e=>{if(e.pointerType==='mouse'&&e.button===0){if(press&&!press.drag&&!press.held)attack();press=null}touches.delete(e.pointerId);pinch=0};
canvas.onpointercancel=e=>{press=null;touches.delete(e.pointerId);pinch=0};
canvas.addEventListener('mousedown',e=>{if(e.button!==2||!playing||paused)return;if(S.lvl>=2&&H.cd.spin<=0)spin();else bolt()});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.onpointermove=e=>{const p=touches.get(e.pointerId);if(!p)return;
  if(e.pointerType==='mouse'&&press&&!press.drag){if(press.held||Math.hypot(e.clientX-press.x,e.clientY-press.y)<7)return;press.drag=true}if(touches.size===1)camYaw-=(e.clientX-p[0])*.007;touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size===2){const[a,b]=[...touches.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)camDist=clamp(camDist*pinch/d,camCfg().z[0],camCfg().z[1]);pinch=d}};
canvas.addEventListener('wheel',e=>{e.preventDefault();camDist=clamp(camDist*(1+Math.sign(e.deltaY)*.08),camCfg().z[0],camCfg().z[1])},{passive:false});
for(const[id,fn] of[['bAtk',attack],['bDodge',dodge],['bSpin',spin],['bBolt',bolt],['bPot',potion],['bUlt',ultimate]]){
  $(id).addEventListener('pointerdown',e=>{e.preventDefault();fn()});
  $(id).addEventListener('click',e=>{if(e.detail===0)fn()});
}
$('act').onclick=interact;$('bBag').onclick=()=>!paused&&bag();$('bSet').onclick=()=>!paused&&settings();

/* ================= pembaruan ================= */
function collide(o,r){for(const c of colliders)pushOut(o,r,c);for(const it of items)if(it.label==='Buka peti')pushOut(o,r,{x:it.x,z:it.z,r:.55})}
function tryMove(o,dx,dz,r){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2));dx/=n;dz/=n;
  for(let i=0;i<n;i++){if(walkable(o.x+dx,o.z))o.x+=dx;if(walkable(o.x,o.z+dz))o.z+=dz;collide(o,r)}}
/* jalan menuju sasaran; bila tertahan, memutar lewat samping */
function steer(e,want,spd,dt,r){
  let a=want;if(e.around>0){e.around-=dt;a=want+e.side*1.5}
  const px=e.x,pz=e.z;tryMove(e,Math.sin(a)*spd*dt,Math.cos(a)*spd*dt,r);
  const got=(e.x-px)*Math.sin(a)+(e.z-pz)*Math.cos(a);
  if(got<spd*dt*.45){e.tries=(e.tries||0)+1;e.side=e.side||(rnd()<.5?1:-1);if(e.around>0)e.side=-e.side;e.around=Math.min(3,.35+e.tries*.25)}
  else if(!(e.around>0))e.tries=Math.max(0,(e.tries||0)-dt*2);
}
const rangeRing=decal('#ffe9a8'),tgtRing=decal('#ff8a6a');rangeRing.material.opacity=0;tgtRing.material.opacity=0;scene.add(rangeRing,tgtRing);let ringA=0,ringT=0;
/* ---------- siang malam dan cuaca ---------- */
const NIGHT_TINT=C('#7f98ff'),DAY_LEN=480,OUTSIDE=['desa','hutan','ruin','salju'];
let skyGloom=0,nightK=0,wx={kind:'cerah',t:150,k:0,next:'cerah'};
const RAIN_N=coarse?160:320,rainPos=new Float32Array(RAIN_N*3);for(let i=0;i<RAIN_N;i++){rainPos[i*3]=rr(-16,16);rainPos[i*3+1]=rr(0,16);rainPos[i*3+2]=rr(-16,16)}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RAIN_N*3),3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({map:glowTex,blending:THREE.AdditiveBlending,color:0xcfe6ff,size:.3,transparent:true,opacity:0,depthWrite:false,fog:false}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
const dayPhase=()=>(.42+T/DAY_LEN)%1;
function timeWord(){const p=dayPhase();return nightK>.6?'Malam':nightK>.25?(p<.5?'Fajar':'Senja'):p<.5?'Pagi':'Siang'}
function updateSky(dt){
  const out=playing&&!Dun&&OUTSIDE.includes(curArea),s=Math.sin(TAU*(dayPhase()-.25)),n=clamp((.2-s)/.55,0,1);
  nightK=lerp(nightK,out?n:0,Math.min(1,dt*1.5));
  wx.t-=dt;if(wx.t<=0){wx.kind=wx.next;wx.t=rr(80,150);wx.next=(S.done||S.main>=2)?['cerah','cerah','hujan','kabut'][Math.floor(Math.random()*4)]:'cerah'}
  const rainOk=out&&curArea!=='salju',want=rainOk&&wx.kind==='hujan'?1:0,fogW=out&&wx.kind==='kabut'?1:0;
  wx.k=lerp(wx.k,want,Math.min(1,dt*.5));wx.f=lerp(wx.f||0,fogW,Math.min(1,dt*.5));
  skyGloom=nightK*.6+wx.k*.22+wx.f*.1;
  scene.fog.near=lerp(46,curArea==='bawah'?46:18,wx.f)*(1-.35*wx.k);scene.fog.far=lerp(135,75,wx.f)*(1-.3*wx.k);if(curArea==='kubur'){scene.fog.near=10;scene.fog.far=70}else if(curArea==='badai'){scene.fog.near=9;scene.fog.far=64}else if(curArea==='mistis'){scene.fog.near=6;scene.fog.far=52}
  atmosTick(dt);rain.visible=wx.k>.03;if(rain.visible){rain.material.opacity=.55*wx.k;const a=rainGeo.attributes.position.array;
    for(let i=0;i<RAIN_N;i++){let y=rainPos[i*3+1]-dt*(22+i%5);if(y<0)y+=16;rainPos[i*3+1]=y;a[i*3]=H.x+rainPos[i*3]+y*.12;a[i*3+1]=height(H.x,H.z)+y;a[i*3+2]=H.z+rainPos[i*3+2]}
    rainGeo.attributes.position.needsUpdate=true}
}
function updateRange(dt){
  checkBadges(dt);
  {const a=AURAS[S.aura];if(a&&a.c&&playing&&H.hp>0&&a.open()){if(auraGlow.userData.c!==a.c){auraGlow.userData.c=a.c;auraGlow.material.color.set(a.c)}auraGlow.visible=true;auraGlow.material.opacity=.4+Math.sin(T*3)*.08;auraGlow.position.set(H.x,height(H.x,H.z)+.9,H.z);
    if(Math.random()<dt*7)burst(H.x+rr(-.6,.6),height(H.x,H.z)+.15,H.z+rr(-.6,.6),a.c,1,1.6)}else auraGlow.visible=false}
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  const cb=$('combo');if(cb){const on=combo>=2,txt='Combo x'+combo;if(cb.hidden===on)cb.hidden=!on;if(on&&cb.textContent!==txt)cb.textContent=txt}
  ringT-=dt;const R=atkRange(),t=playing&&!Dun?nearestEnemy(R+(classOf().ranged?0:1.5)):null,near=playing&&enemies.some(e=>!e.dead&&dist(H.x,H.z,e.x,e.z)<R+5);
  const want=H.hp>0&&(ringT>0||(near&&!classOf().ranged)||(t&&classOf().ranged))?.55:0;ringA+=(want-ringA)*Math.min(1,dt*8);
  rangeRing.visible=ringA>.01;rangeRing.material.opacity=ringA;{const rg=classOf().ranged&&t,dd=rg?dist(H.x,H.z,t.x,t.z):0;rangeRing.material.color.set(rg&&dd>=R*idealBand()[0]&&dd<=R*idealBand()[1]?'#9dff8a':'#ffe9a8')}if(rangeRing.visible){if(rangeRing.userData.R!==R){rangeRing.userData.R=R;rangeRing.geometry.dispose();rangeRing.geometry=new THREE.RingGeometry(1-.16/R,1,64).rotateX(-Math.PI/2)}rangeRing.position.set(H.x,height(H.x,H.z)+.12,H.z);rangeRing.scale.setScalar(R)}
  tgtRing.visible=!!t&&ringA>.01;if(t){tgtRing.material.opacity=.7;tgtRing.position.set(t.x,height(t.x,t.z)+.14,t.z);tgtRing.scale.setScalar(t.kind.r+.5+Math.sin(T*8)*.05)}
}
function updateHero(dt){updateRange(dt);
  const m=moveInput();H.inv-=dt;for(const k in H.cd)H.cd[k]=Math.max(0,H.cd[k]-dt);H.comboT-=dt;
  const busy=H.atk.t<.55&&!H.atk.spin;
  if(H.dash>0){H.dash-=dt;tryMove(H,H.dx*24*dt,H.dz*24*dt,.45);H.speed=8}
  else if(m.l>.08){const sp=stat.spd*m.l*(busy?.3:1);tryMove(H,m.x/m.l*sp*dt,m.z/m.l*sp*dt,.45);H.speed=sp;
    if(!busy){const a=Math.atan2(m.x,m.z);let d=((a-H.face+Math.PI*3)%TAU)-Math.PI;H.face+=d*Math.min(1,dt*14)}
    H.step+=sp*dt;if(H.step>1.6){H.step=0;if(!reduceMotion)burst(H.x,height(H.x,H.z)+.1,H.z,curArea==='salju'?'#ffffff':'#b9a27a',2,1)}}
  else H.speed=0;
  if(H.atk.t<1){const dur=H.atk.spin?.45:(H.atk.combo===2?.55:.38)*classOf().dur;H.atk.t+=dt/dur;
    if(!H.atk.done&&H.atk.t>=.45){H.atk.done=true;strikeNow()}}
  if(H.queued&&H.atk.t>=.68){H.queued=false;attack()}
  if(press&&!press.drag&&(press.t+=dt)>=.22)press.held=true;
  if((keys.KeyJ||(press&&press.held))&&H.atk.t>=1)attack();
  const y=height(H.x,H.z);hero.g.position.set(H.x,y,H.z);hero.g.rotation.y=H.face;
  animHumanoid(hero,T,H.speed,H.atk);stepSound(dt);
  hero.g.visible=H.inv>.56||H.inv<=0||Math.floor(T*16)%2===0;
  const swing=!classOf().ranged&&H.atk.t<1&&!H.atk.spin&&H.atk.t>.3&&H.atk.t<.8;
  slash.position.set(H.x,y+1.05,H.z);slash.rotation.y=H.face;slashMat.opacity=swing?Math.max(0,Math.sin((H.atk.t-.3)*2*Math.PI))*.3:0;slash.scale.setScalar(H.atk.combo===2?1.3:1);
  heroLight.position.set(H.x,y+2.4,H.z);
  trail.update(!classOf().ranged&&H.atk.t<1&&(H.atk.spin||(H.atk.t>.28&&H.atk.t<.7)),dt);
  inFight=enemies.some(e=>!e.dead&&e.state==='chase'&&dist(H.x,H.z,e.x,e.z)<16);
  const lock=nearestEnemy(8);lockRing.visible=!!lock;if(lock){lockRing.position.set(lock.x,height(lock.x,lock.z)+.12,lock.z);lockRing.scale.setScalar(lock.kind.r*(1.25+Math.sin(T*7)*.08))}
}
function updateEnemies(dt){
  for(const e of enemies.slice()){
    const k=e.kind;
    if(e.dead){e.dead+=dt;const dur=k.boss?1.4:.6,q=Math.min(1,e.dead/dur),fall=Math.min(1,q*1.7);
      if(e.rig.glb){if(!e.rig.died){e.rig.died=true;playOne(e.rig,'Death_A',dur*.75,true)}tickRig(e.rig,dt);e.rig.g.position.y=height(e.x,e.z)-smooth(.75,1,q)*1.2}else{e.rig.g.rotation.x=-fall*fall*1.45;e.rig.g.position.y=height(e.x,e.z)+Math.sin(fall*Math.PI)*.5-smooth(.6,1,q)*1.6}
      e.rig.mat.emissive.setRGB(1-q,(1-q)*.8,(1-q)*.5);if(k.boss&&Math.random()<dt*25)burst(e.x+rr(-1,1),height(e.x,e.z)+rr(.5,3),e.z+rr(-1,1),k.color,6,5);
      if(q>=1){burst(e.x,height(e.x,e.z)+.5,e.z,k.color,14,4);despawn(e)}continue}
    const dp=dist(e.x,e.z,H.x,H.z);
    if(dp>60&&!e.goal)continue;
    let tx=null,tz=null,target='hero';
    if(e.goal&&dp>e.aggro){tx=e.goal.x;tz=e.goal.z;target='lantern'}
    else if(e.state==='chase'||dp<e.aggro){e.state='chase';tx=H.x;tz=H.z;
      if(!k.boss&&!e.goal&&e.tag.startsWith('camp')&&dist(e.x,e.z,e.hx,e.hz)>26){e.state='home'}}
    if(e.state==='home'){tx=e.hx;tz=e.hz;target='home';if(dist(e.x,e.z,e.hx,e.hz)<1.5){e.state='idle';e.hp=e.max;drawBar(e)}}
    let moving=false;e.cool-=dt;e.strike-=dt;e.stagger=(e.stagger||0)-dt;if(e.stagger>0)tx=null;
    const td=tx===null?0:dist(e.x,e.z,tx,tz),want=tx===null?0:Math.atan2(tx-e.x,tz-e.z);
    const reach=target==='lantern'?3.6:k.reach+(k.boss?0:0);
    if(e.wind>0){e.wind-=dt;if(e.wind<=0)enemyStrike(e,target)}
    else if(tx!==null){
      e.face+=(((want-e.face+Math.PI*3)%TAU)-Math.PI)*Math.min(1,dt*8);
      if(td>reach*(k.ranged?1:.85)){steer(e,want,k.spd*(e.slow>0?.55:1),dt,k.r*.7);moving=true}
      else if(e.cool<=0&&e.strike<=0&&target!=='home'){e.wind=k.wind;e.tx=H.x;e.tz=H.z;
        if(k.ranged){}else{const d=decal('#ff3b55',.34);const fx=target==='lantern'?e.x:e.x+Math.sin(e.face)*reach*.55,fz=target==='lantern'?e.z:e.z+Math.cos(e.face)*reach*.55;
          d.position.set(fx,height(fx,fz)+.15,fz);d.scale.setScalar(reach*.72);scene.add(d);e.decal=d;e.fx=fx;e.fz=fz}}
    }
    if(k.boss&&e.state==='chase'){e.special-=dt;if(e.special<=0&&e.wind<=0){bossSpecial(e);e.special=e.hp<e.max*.5?3.4:5}}
    if(e.kx||e.kz){tryMove(e,e.kx*dt,e.kz*dt,k.r*.7);e.kx*=Math.pow(.001,dt);e.kz*=Math.pow(.001,dt);if(Math.abs(e.kx)+Math.abs(e.kz)<.1)e.kx=e.kz=0}
    for(const o of enemies){if(o===e||o.dead)continue;const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz),min=(k.r+o.kind.r)*.85;if(d<min&&d>.001&&!k.boss){e.x+=dx/d*(min-d)*.5;e.z+=dz/d*(min-d)*.5}}
    const y=height(e.x,e.z);e.rig.g.position.set(e.x,y,e.z);e.rig.g.rotation.y=e.face;animCreature(e,T,moving);
    const base=e.size||(e.type==='raja'?2.2:e.type==='ratu'?1.75:e.type==='kumbang'?.92:1),pop=Math.max(0,e.pop||0);e.pop=pop-dt*6;e.rig.g.scale.set(base*(1+pop*.16),base*(1-pop*.12),base*(1+pop*.16));e.rig.g.rotation.x=!e.rig.glb&&e.stagger>0?-e.stagger*1.3:0;
    e.flash-=dt;const f=e.flash>0?1:0;e.slow-=dt;const cold=!f&&e.slow>0;e.rig.mat.emissive.setRGB(f*.42,f*.3+(cold?.07:0),f*.2+(cold?.2:0));
    e.bar.position.set(e.x,y+e.top,e.z);
  }
}
function enemyStrike(e,target){
  const k=e.kind;e.strike=.25;e.cool=k.boss?1.15:rr(1,1.9);if(e.decal){scene.remove(e.decal);e.decal=null}
  if(k.ranged){const a=Math.atan2((target==='lantern'?0:H.x)-e.x,(target==='lantern'?0:H.z)-e.z),n=k.boss?5:1;
    for(let i=0;i<n;i++)shoot(e.x,e.z,a+(i-(n-1)/2)*.24,11,k.color,k.dmg*(e.dmgMul||1),false,k.boss?.36:.26);SFX.eBolt();return}
  shockwave(e.fx,e.fz,'#ff5d73',k.reach*.75,.25);
  if(target==='lantern'){if(R.lhp!==undefined){R.lhp-=k.boss?10:2.6;burst(0,4,0,'#ffb545',8,4);SFX.hit()}return}
  if(dist(H.x,H.z,e.fx,e.fz)<k.reach*.75+.35)hurt(k.dmg*(e.dmgMul||1),e);
  if(k.boss){shake=Math.max(shake,.5);SFX.boom()}
}
function bossSpecial(e){
  const low=e.hp<e.max*.5;SFX.spin();
  if(e.kind.special)return e.kind.special(e,low);
  if(e.type==='akar'){for(let i=0;i<(low?7:5);i++)hazard(H.x+(i?rr(-7,7):0),H.z+(i?rr(-7,7):0),2.2,1.1+i*.12,20,'#7dff5a');
    if(low&&enemies.length<8){spawn('lumut',e.x+3,e.z,{tag:'quest',aggro:30});spawn('lumut',e.x-3,e.z,{tag:'quest',aggro:30})}}
  if(e.type==='batu'){hazard(e.x,e.z,7.5,1.3,32,'#ffb545');if(low)for(let i=0;i<5;i++)hazard(H.x+rr(-8,8),H.z+rr(-8,8),2.4,1.6,24,'#ff8a2a')}
  if(e.type==='ratu'){const n=low?16:10;for(let i=0;i<n;i++)shoot(e.x,e.z,i/n*TAU+T,8,'#8fdcff',18,false,.3);if(low)for(let i=0;i<4;i++)hazard(H.x+rr(-5,5),H.z+rr(-5,5),2.3,1.2,26,'#8fdcff')}
  if(e.type==='raja'){const m=Math.floor(Math.random()*3);
    if(m===0){const n=low?22:14;for(let i=0;i<n;i++)shoot(e.x,e.z,i/n*TAU,9,'#c04dff',22,false,.32)}
    else if(m===1){for(let i=0;i<(low?10:6);i++)hazard(H.x+(i?rr(-9,9):0),H.z+(i?rr(-9,9):0),2.6,1+i*.13,34,'#ff4df0')}
    else{hazard(e.x,e.z,8.5,1.35,40,'#c04dff');if(low&&enemies.length<6){spawn('bayang',e.x+5,e.z,{tag:'quest',aggro:40});spawn('bayang',e.x-5,e.z,{tag:'quest',aggro:40})}}}
}
function updateFx(dt){
  vfxUpdate(dt);
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.life-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.y=lerp(s.y,height(s.x,s.z)+1.2,dt*8);s.m.position.set(s.x,s.y,s.z);if(!s.arrow)s.m.rotation.x+=dt*9;
    if(Math.random()<dt*22)burst(s.x,s.y,s.z,s.color,1,1);
    if(Dun&&!dunCell(s.x,s.z))s.life=0;
    if(s.friendly){for(const e of enemies){if(e.dead||s.hit.has(e)||!canHit(e))continue;if(dist(s.x,s.z,e.x,e.z)<e.kind.r+.55){s.hit.add(e);{damageEnemy(e,s.dmg,s.vx/40,s.vz/40);if(s.sweet)floatText(e.x,height(e.x,e.z)+e.top+.4,e.z,'Tepat!','#9dff8a')}
          if(s.splash){shockwave(s.x,s.z,s.color,2.4,.28);for(const f of enemies.slice())if(f!==e&&!f.dead&&dist(s.x,s.z,f.x,f.z)<2.2+f.kind.r)damageEnemy(f,s.dmg*.6)}
          if(!s.pierce){s.life=Math.min(s.life,0);break}}}}
    else if(dist(s.x,s.z,H.x,H.z)<.75){hurt(s.dmg);s.life=0}
    if(s.life<=0){burst(s.x,s.y,s.z,s.color,8,3);scene.remove(s.m);(shotPool[s.m.userData.key]||(shotPool[s.m.userData.key]=[])).push(s.m);shots.splice(i,1)}}
  for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];h.t+=dt;h.a.scale.setScalar(h.r*Math.min(1,h.t/h.delay));
    if(h.t>=h.delay){if(h.t<90){burst(h.x,height(h.x,h.z)+.4,h.z,h.color,22,7);shockwave(h.x,h.z,h.color,h.r*1.15,.3);if(dist(H.x,H.z,h.x,h.z)<h.r&&h.dmg)hurt(h.dmg);shake=Math.max(shake,.25)}scene.remove(h.a,h.b);hazards.splice(i,1)}}
  for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.t+=dt;const k=w.t/w.dur;w.m.scale.setScalar(.3+w.r*(1-Math.pow(1-Math.min(1,k),3)));w.m.material.opacity=1-k;if(k>=1){scene.remove(w.m);waves.splice(i,1)}}
  if(sparks.length||sparkIM.count){
    for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.t-=dt;if(s.t<=0){sparkPool.push(s);sparks[i]=sparks[sparks.length-1];sparks.pop();continue}
      s.v.y-=13*dt;s.x+=s.v.x*dt;s.y+=s.v.y*dt;s.z+=s.v.z*dt;s.rx+=dt*7}
    for(let i=0;i<sparks.length;i++){const s=sparks[i],k=Math.max(0,Math.min(1,s.t*2.5));_sp.set(s.x,s.y,s.z);_sq.setFromAxisAngle(_sx,s.rx);_ss.set(k,k,k);_sm.compose(_sp,_sq,_ss);sparkIM.setMatrixAt(i,_sm);sparkIM.setColorAt(i,s.c)}
    sparkIM.count=sparks.length;sparkIM.instanceMatrix.needsUpdate=true;sparkIM.instanceColor.needsUpdate=true}
  const w=$('game').clientWidth,hh=$('game').clientHeight;
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;const v=f.p.clone();v.y+=f.t*1.6;v.project(camera);f.d.style.left=(v.x+1)/2*w+'px';f.d.style.top=(1-v.y)/2*hh+'px';f.d.style.opacity=v.z<1?1-Math.max(0,f.t-.6)*2.5:0;if(f.t>1){f.d.remove();floats.splice(i,1)}}
}
function updateItems(dt){
  for(const it of items.slice()){it.gl.material.opacity=.4+Math.sin(T*3+it.x)*.18;if(it.auto){it.m.rotation.y+=dt;it.m.position.y=.1+Math.sin(T*2.5+it.z)*.1;
    if(dist(H.x,H.z,it.x,it.z)<1.5){if(it.pick){it.pick(it);SFX.pick();burst(it.x,height(it.x,it.z)+.8,it.z,'#ffffff',20,4);removeItem(it);persist();continue}const s=it.tag==='mush'?S.side.jamur:S.side.bijih;s.n++;SFX.pick();burst(it.x,height(it.x,it.z)+.8,it.z,it.tag==='mush'?'#52e3c6':'#ff9a4a',20,4);floatText(it.x,height(it.x,it.z)+1.6,it.z,(it.tag==='mush'?'Jamur ':'Bijih ')+s.n,'#ffffff');removeItem(it);persist()}}}
}

/* ================= HUD ================= */
const mapC=$('map').getContext('2d'),mapBg=document.createElement('canvas');mapBg.width=mapBg.height=240;
{const c=mapBg.getContext('2d');for(let i=0;i<240;i+=3)for(let j=0;j<240;j+=3){const x=i-120,z=j-120,h=height(x,z);c.fillStyle=h<-.8?'#1d4a78':'#'+groundColor(x,z,h).getHexString();c.fillRect(i,j,3,3)}}
function objective(){
  if(Dun)return dunObjective();
  if(race)return SIDE.kurir.at();const q=MAIN[S.main];return q?q.at():null;
}
function drawMap(){
  const c=mapC,sc=2.5;c.save();c.clearRect(0,0,224,224);c.beginPath();c.arc(112,112,112,0,TAU);c.clip();c.fillStyle='#1d4a78';c.fillRect(0,0,224,224);
  const dot=(x,z,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()};
  c.translate(112,112);c.rotate(camYaw);c.scale(sc,sc);c.translate(-H.x,-H.z);if(inAbu())abuMap(c,dot);else if(inB3())b3Map(c,dot);else if(inB4())b4Map(c,dot);if(Dun){c.fillStyle='#10081f';c.fillRect(DX-40,-40,120,120);c.fillStyle='#8d88ad';for(const[a,b,d,e] of Dun.rects)c.fillRect(a,d,b-a,e-d);dot(Dun.start.x,Dun.start.z,'#52e3c6',1.8);if(Dun.cleared)dot(Dun.end.x,Dun.end.z,'#ffbf47',2.2)}else{c.drawImage(mapBg,-120,-120);for(const p of PROJECTS)if(S.main>=1&&!built(p.id)){c.fillStyle='#e2bd82';c.fillRect(p.x-1.2,p.z-1.2,2.4,2.4)}if(S.main>=1){c.fillStyle='#b46cff';c.fillRect(GATE.x-1.4,GATE.z-1.4,2.8,2.8)}}
  for(const n of npcs)dot(n.x,n.z,'#52e3c6',1.6);for(const it of items)dot(it.x,it.z,it.tag==='chest'?'#ffd35a':'#8affd9',1.4);
  for(const e of enemies)if(!e.dead)dot(e.x,e.z,'#ff5d73',e.kind.boss?3.4:1.5);
  const o=objective();if(o){let dx=o.x-H.x,dz=o.z-H.z,d=Math.hypot(dx,dz);if(d>38){dx*=38/d;dz*=38/d}c.strokeStyle='#1a1030';c.lineWidth=1.2;dot(H.x+dx,H.z+dz,'#ffbf47',3+Math.sin(T*5)*.6);c.stroke()}
  c.restore();c.save();c.translate(112,112);c.rotate(camYaw-H.face+Math.PI);c.fillStyle='#fff';c.strokeStyle='#1a1030';c.lineWidth=3;c.beginPath();c.moveTo(0,-13);c.lineTo(9,9);c.lineTo(0,4);c.lineTo(-9,9);c.closePath();c.stroke();c.fill();c.restore();
}
let hudT=0,questHtml='';
function updateHud(dt){
  const mh=stat.maxHp;$('hp').children[0].style.transform=`scaleX(${clamp(H.hp/mh,0,1)})`;$('hp').children[1].textContent=Math.ceil(H.hp)+' / '+mh;
  $('xp').children[0].style.transform=`scaleX(${clamp(S.xp/stat.need,0,1)})`;$('xp').classList.toggle('cap',tertahan());
  for(const[id,k,max,locked] of[['bDodge','dodge',classOf().dodge,false],['bSpin','spin',6,S.lvl<2],['bBolt','bolt',3.5,!hasBolt()]]){const b=$(id);b.disabled=locked;b.querySelector('.cd').style.setProperty('--p',(H.cd[k]/(max*stat.cdr)*100)+'%')}
  {const u=$('bUlt'),full=FX.rage>=100;u.disabled=!full;u.classList.toggle('ready',full);u.style.setProperty('--p',FX.rage+'%')}
  const a=$('act');findNear();a.hidden=!near;if(near&&a.textContent!==near.label)a.textContent=near.label;
  const o=objective(),ar=$('arrow');
  if(o&&dist(H.x,H.z,o.x,o.z)>9&&!bossNow){const d=dist(H.x,H.z,o.x,o.z),wa=Math.atan2(o.x-H.x,o.z-H.z),rel=wa-camYaw-Math.PI,w=$('game').clientWidth,h=$('game').clientHeight;
    const sx=w/2-Math.sin(rel)*Math.min(w*.34,190),sy=h*.5-Math.cos(rel)*Math.min(h*.24,170);ar.hidden=false;ar.style.transform=`translate(${sx}px,${sy}px)`;ar.firstElementChild.style.transform=`rotate(${-rel}rad)`;ar.lastElementChild.textContent=Math.round(d)+' m'}
  else ar.hidden=true;
  const bb=$('bossbar');bb.hidden=!bossNow;if(bossNow){bb.firstElementChild.textContent=bossNow.kind.name;bb.querySelector('i').style.transform=`scaleX(${Math.max(0,bossNow.hp/bossNow.max)})`}
  hudT-=dt;if(hudT>0)return;hudT=.12;
  $('lvn').textContent=S.lvl;$('bPot').querySelector('small').textContent=S.pots;
  $('purse').textContent=`${S.gold} koin   ${crystalCount()}/3 Bara`+(Dun?'':(OUTSIDE.includes(curArea)?'   '+timeWord()+(wx.p>.5?', badai salju':wx.k>.5?', hujan':wx.f>.5?', kabut':''):wx.p>.5?'   Badai abu':''));
  const q=Dun?{t:(Run.daily?'Harian, lantai ':'Lantai ')+Dun.floor,d:Dun.cleared?'Turun lewat tangga, atau keluar lewat portal hijau.':`Kalahkan musuh. Tersisa ${enemies.filter(e=>e.tag==='dun'&&!e.dead).length}.`}:MAIN[S.main],box=$('quest');
  const side=Object.keys(SIDE).filter(id=>!Dun&&S.side[id]&&S.side[id].state===1).map(id=>SIDE[id].d(S.side[id]));
  const desc=q?(typeof q.d==='function'?q.d():q.d):'Jelajahi lembah dan selesaikan misi sampingan.';
  const key=(q?q.t:'Lembah damai')+'|'+desc+'|'+side.join('|');
  if(key!==questHtml){questHtml=key;box.replaceChildren(el('h3',q?q.t:'Lembah damai'),el('p',desc),...side.slice(0,2).map(t=>{const p=el('p');p.append(el('small',t));return p}))}
  markNpcs();drawMap();
}

/* ================= loop ================= */
let last=performance.now(),areaName='',titleMode=true,autosave=0;
const camPos=new V3(0,30,40),look=new V3(0,3,0);
const SUN_OFF=new V3(18,34,-14),SUN_R=new V3(0,1,0).cross(SUN_OFF).normalize(),SUN_U=SUN_OFF.clone().normalize().cross(SUN_R),snapT=new V3();
function frame(now){lastFrameAt=performance.now();
  xrayMat.visible=!titleMode;
  const raw=(now-last)/1000,dt=clamp(raw,0,.05);last=now;watchFps(raw);if(showFps)$('fps').textContent=Math.round(fps.value)+' fps, grafis '+['tinggi','sedang','ringan'][tier]+', suara '+(AC?AC.state:'-');T+=dt;uTime.value=T;
  curDt=dt;
  if(cine>0&&!paused){cine-=dt;if(cine<=0){$('cine').classList.remove('on');$('hud').classList.remove('cine');cineTarget=null}
    for(const e of enemies){e.rig.g.position.set(e.x,height(e.x,e.z),e.z);animCreature(e,T,false)}updateFx(dt)}
  else if(playing&&!paused){
    const sd=hitStop>0?dt*.08:FX.slow>0?dt*.35:dt;hitStop-=dt;FX.slow-=dt;curDt=sd;
    { const dt=sd; updateHero(dt);updateEnemies(dt);updateFx(dt);updateItems(dt);updateStory(dt);updateTimers(dt);updatePet(dt);updateDungeon(dt);updateRace(dt);updateCamps(dt); }
    if(pendingPerks>0&&H.hp>0&&cine<=0)choosePerk();
    autosave+=dt;if(autosave>15){autosave=0;persist()}
  }
  for(const n of npcs){const d=dist(n.x,n.z,H.x,H.z);animHumanoid(n.rig,T+n.seed,0);if(d<9)n.rig.g.rotation.y=Math.atan2(H.x-n.x,H.z-n.z);n.mark.position.y=2.75+Math.sin(T*3)*.12}
  const n=crystalCount();greatLantern.shards.forEach((s,i)=>{s.visible=i<n;const a=T*.8+i*2.09;s.position.set(Math.cos(a)*1.9,4.6+Math.sin(T*2+i)*.3,Math.sin(a)*1.9);s.rotation.y=T*2});
  greatLantern.core.rotation.y=T;greatLantern.core.material.emissiveIntensity=.6+n*.4+(S.done?1:0);greatLantern.halo.scale.setScalar(3+n*1.2+Math.sin(T*2)*.25+(S.done?3:0));
  tower.eye.visible=tower.h.visible=!S.done;tower.eye.rotation.y=T*.6;
  braziers.forEach(b=>{if(b.lit)b.f.scale.set(1,1+Math.sin(T*13+b.x)*.18,1)});
  if(titleMode){const a=T*.07;camPos.set(Math.sin(a)*30,14,Math.cos(a)*30);look.set(0,3,0);camera.position.copy(camPos);camera.lookAt(look);curArea='desa'}
  else{
    curArea=areaAt(H.x,H.z);
    const big=(bossNow?1.35:1)*(1+(reduceMotion?0:.28*Math.min(1,FX.push))),cc=camCfg(),dd=cc.d[camera.aspect<1?1:0]*camDist*big,y=height(H.x,H.z);
    const pi=camera.aspect<1?1:0,ch=Array.isArray(cc.h)?cc.h[pi]:cc.h,cr=Array.isArray(cc.r)?cc.r[pi]:cc.r;
    const want=new V3(H.x+Math.sin(camYaw)*dd*cr,y+dd*ch,H.z+Math.cos(camYaw)*dd*cr);
    const aim=new V3(H.x,y+1.4,H.z);
    if(cine>0&&cineTarget){const t=cineTarget,ty=height(t.x,t.z);aim.set(t.x,ty+t.top*.5,t.z);const a=Math.atan2(H.x-t.x,H.z-t.z)+Math.sin(cine*.9)*.25,r=t.top*2.6+4;want.set(t.x+Math.sin(a)*r*.8,ty+t.top*1.45+4,t.z+Math.cos(a)*r*.8)}
    camPos.lerp(want,1-Math.pow(.002,dt));look.lerp(aim,1-Math.pow(.0005,dt));
    fovKick=Math.max(0,fovKick-dt*3.5);const fov=camFov()+fovKick*6;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.position.copy(camPos);
    if(shake>0){shake=Math.max(0,shake-dt*2.2);if(!reduceMotion){camera.position.x+=(Math.random()-.5)*shake*.55;camera.position.y+=(Math.random()-.5)*shake*.55}}
    camera.lookAt(look);camera.updateMatrixWorld();
    if(playing&&curArea!==areaName&&!paused){areaName=curArea;if(curArea!=='bawah')toast(curArea==='abu'?'Lembah Abu':curArea==='kubur'?'Kuburan Tua':curArea==='mistis'?'Area Mistis':curArea==='badai'?'Dataran Badai':AREA[curArea].name);if(curArea==='desa'&&built('tabib')&&S.pots<(built('kebun')?5:3)){S.pots=built('kebun')?5:3;later(2.5,()=>toast('Balai Tabib mengisi ramuanmu'))}}
    const seen=[54,47,40][tier];
    for(const e of enemies)e.rig.g.visible=dist(e.x,e.z,H.x,H.z)<seen&&(cine>0||onScreen(e,e.kind.boss?1.9:1.45));
    for(const n of npcs)n.rig.g.visible=dist(n.x,n.z,H.x,H.z)<seen;
    updateHud(dt);
  }
  {const tx=54/sun.shadow.mapSize.x,p=snapT.set(look.x,0,look.z),u=p.dot(SUN_R),v=p.dot(SUN_U);p.addScaledVector(SUN_R,Math.round(u/tx)*tx-u).addScaledVector(SUN_U,Math.round(v/tx)*tx-v);
    sun.position.copy(p).add(SUN_OFF);sun.target.position.copy(p)}
  updateSky(dt);
  updateMood(curArea,titleMode?.45:S.done?1:.25+crystalCount()*.25,dt,undefined,skyGloom);
  if(nightK>.01){sun.intensity*=1-.6*nightK;hemi.intensity*=1-.4*nightK;sun.color.lerp(NIGHT_TINT,.55*nightK);hemi.color.lerp(NIGHT_TINT,.4*nightK)}
  cinemaLight();
  updateMotes(T,look.x,look.z,curArea);
  ultraTick(dt);
  composer.render(dt);
}
function begin(state){
  audioStart();S=state;S.cls=CLASSES[S.cls]?S.cls:'ksatria';S.side=S.side||{};S.perks=S.perks||{};S.chests=S.chests||[];S.built=S.built||[];S.pets=S.pets||[];S.deep=S.deep||0;S.badges=S.badges||{};S.arena=S.arena||{};S.kills=S.kills||0;S.nightKills=S.nightKills||0;S.used=S.used||{};S.pet=S.pet||'';dunClear();
  if(S.wpn===undefined||!ownsGear(WEAPONS,S.wpn))S.wpn=Object.keys(WEAPONS).filter(id=>ownsGear(WEAPONS,id)).sort((a,b)=>WEAPONS[b].atk-WEAPONS[a].atk)[0];
  if(S.shd===undefined||!ownsGear(SHIELDS,S.shd))S.shd=Object.keys(SHIELDS).filter(id=>id&&ownsGear(SHIELDS,id)).sort((a,b)=>SHIELDS[b].guard-SHIELDS[a].guard)[0]||'';
  S.cls=CLASSES[S.cls]?S.cls:'ksatria';refreshHero();
  if(S.side.kurir&&S.side.kurir.state===1)delete S.side.kurir;
  document.body.classList.toggle('uji',!!S.uji);playing=true;titleMode=false;paused=false;H.x=0;H.z=8.5;H.hp=stat.maxHp;H.face=Math.PI;camYaw=0;pendingPerks=0;
  enemies.slice().forEach(despawn);CAMPS.forEach(c=>c.wait=0);race=null;timers.length=0;cine=0;hitStop=0;$('cine').classList.remove('on');$('hud').classList.remove('cine');
  setupStage();placeChests();placeSideItems();syncVillage();makePet(S.pet&&PETS[S.pet].own()?S.pet:'');
  $('title').hidden=true;$('hud').hidden=false;camPos.set(0,12,22);look.set(0,2,7);
  if(S.main>=1&&!dailyNow())later(6,()=>{if(!Dun)toast('Ruang harian baru menanti di gerbang ungu',3500)});
  coachStart();
}
$('bNew').onclick=()=>{if(saved&&!$('bNew').dataset.sure){$('bNew').dataset.sure=1;$('bNew').textContent='Tekan lagi, progres lama dihapus';return}const d=S.diff||(saved&&saved.diff);pickClass('ksatria',cls=>{begin(Object.assign(fresh(),{cls}));S.diff=d;persist()})};
$('bCont').onclick=()=>begin(JSON.parse(JSON.stringify(saved)));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){persist();releaseInput()}});

linearize();
new ResizeObserver(resize).observe($('game'));loadPrefs();resize();
$('load').hidden=true;$('title').hidden=false;offerContinue();
renderer.setAnimationLoop(frame);
flushProps();
window.__g={get camera(){return camera},get composer(){return composer},get sky(){return sky},get tr(){return tr},get ultra(){return ultra},setQuality,get leaves(){return leaves},get lfMat(){return lfMat},applyTier,get tier(){return tier},get wx(){return wx},get uWet(){return uWet},kilat,bangunUlang,fresh,gainXp,levelCap,rajaTumbang,get AC(){return AC},SFX,SONG,musicStep,stepSound,settings,setArea(a){curArea=a},setFight(f,b){inFight=f;bossNow=b},get volIdx(){return volIdx},get cur(){return curArea},get musicBus(){return musicBus},get sfxBus(){return sfxBus},scene,charge,ultimate,arenaStart,makeElite,get rainG(){return rainHi?+rainHi.gain.value.toFixed(4):-1},get mood(){return mood},get sun(){return sun},setT(v){T=v},get nightK(){return nightK},dunEnter,dunLeave,get Dun(){return Dun},GATE,PROJECTS,buildProject,choosePet,get pet(){return pet},petMenu,gateMenu,projectMenu,equip,gearMenu,get hero(){return hero},openChest,CHESTS,switchClass,pickClass,openMap,travel,portrait,tryMove,colliders,get maxHp(){return stat.maxHp},hazards,stick,potion,bossIntro(t,x,z){H.x=x;H.z=z+9;bossSpawn(t,x,z)},perf(){renderer.info.autoReset=false;renderer.info.reset();frame(last+33);const r=renderer.info.render;const o={calls:r.calls,tris:r.triangles};renderer.info.autoReset=true;return o},spawn,step(){frame(last+1000/30)},reach(){const R0=.45,N=220,ok=(x,z)=>{if(!walkable(x,z))return false;const p={x,z};for(const c of colliders)pushOut(p,R0,c);return Math.hypot(p.x-x,p.z-z)<.05};const seen=new Set(['110,119']),q=[[110,119]];while(q.length){const[i,j]=q.pop();for(const[a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b,k=u+','+v;if(u<0||v<0||u>=N||v>=N||seen.has(k)||!ok(u-110,v-110))continue;seen.add(k);q.push([u,v])}}
const near=(x,z,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.hypot(a,b)<=r&&seen.has((Math.round(x)+a+110)+','+(Math.round(z)+b+110)))return true;return false};
const pts=[...CHESTS.map(c=>['peti',...c,2]),...MUSH.map(c=>['jamur',...c,1]),...ORE.map(c=>['bijih',...c,1]),...CP.map(c=>['cincin',...c,2]),...braziers.map(b=>['obor',b.x,b.z,2]),['patung',62,6,3],['akar',-72,8,3],['batu',62,-14,3],['ratu',0,-78,3],['raja',0,72,3],['dimas',-30,-74,3],['kemah',6,-48,4],...CAMPS.map(c=>[c.type,c.x,c.z,4])];
return pts.filter(p=>!near(p[1],p[2],p[3])).map(p=>p.slice(0,3))},sim(sec){for(let i=0;i<sec*30;i++){const dt=1/30;T+=dt;curDt=dt;if(cine>0){cine-=dt;if(cine<=0){$('cine').classList.remove('on');$('hud').classList.remove('cine')}}if(playing&&!paused){updateHero(dt);updateEnemies(dt);updateFx(dt);updateItems(dt);updateStory(dt);updateTimers(dt);updatePet(dt);updateDungeon(dt);updateRace(dt);updateCamps(dt);findNear();if(pendingPerks>0&&H.hp>0)choosePerk()}}},pauseRender(v){renderer.setAnimationLoop(v?null:frame)},get paused(){return paused},get race(){return race},get pots(){return S.pots},get S(){return S},H,enemies,items,get boss(){return bossNow},get R(){return R},begin:()=>begin(fresh()),talkDone(){const b=$('talk').querySelector('.main');if(!$('talk').hidden&&b){b.click();return true}return false},
  go(x,z){H.x=x;H.z=z;camPos.set(x+Math.sin(camYaw)*12,12,z+Math.cos(camYaw)*12);look.set(x,1,z)},yaw(v){camYaw=v},zoom(v){camDist=v},keys,attack,spin,bolt,dodge,interact,npc:id=>npcs.find(n=>n.id===id),god(){S.lvl=12;S.atkUp=40;H.inv=1e9;H.hp=1e9},interactNpc,lightBrazier,closeModal,setMain(n){S.main=n;S.done=false;setupStage()}};
