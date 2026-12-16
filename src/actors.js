/* ---------- suara (disintesis): pad, melodi bergema, genderang saat bertarung, angin dan burung ---------- */
let AC=null,master=null,verb=null,soundOn=true,windGain=null,noiseBuf=null,rainHi=null,rainMid=null,voices=0,lastThunder=0;
const SONG={desa:{root:220,chords:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]]},hutan:{root:196,chords:[[0,3,7],[-2,2,5],[3,7,10],[0,3,7]]},
  ruin:{root:207.65,chords:[[0,4,7],[1,5,8],[0,4,7],[-2,1,5]]},salju:{root:246.94,chords:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]]},gerhana:{root:146.83,chords:[[0,3,6],[1,4,8],[-1,3,6],[0,3,7]]},
  abu:{root:130.81,chords:[[0,1,7],[-2,3,7],[0,3,6],[-4,1,5]]},bawah:{root:110,chords:[[0,3,7],[-2,2,5],[-4,0,3],[-5,-1,2]]},
  kubur:{root:98,chords:[[0,3,6],[1,4,7],[0,3,6],[-1,2,5]]},mistis:{root:116.54,chords:[[0,2,7],[-1,3,8],[0,3,7],[1,5,8]]}};
const semi=(f,n)=>f*Math.pow(2,n/12);
function audioStart(){
  if(AC){AC.resume&&AC.resume();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();
    const comp=AC.createDynamicsCompressor();comp.connect(AC.destination);master=AC.createGain();master.gain.value=.55;master.connect(comp);
    const len=AC.sampleRate*(matchMedia('(pointer: coarse)').matches?1.5:2.2),ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
    verb=AC.createConvolver();verb.buffer=ir;const wet=AC.createGain();wet.gain.value=.5;verb.connect(wet);wet.connect(master);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const wind=AC.createBufferSource();wind.buffer=noiseBuf;wind.loop=true;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;windGain=AC.createGain();windGain.gain.value=0;wind.connect(lp);lp.connect(windGain);windGain.connect(master);wind.start();
    /* hujan: derau tersaring, dua lapis (desis halus dan butir deras) */
    const mk=(type,fq,q)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.playbackRate.value=type==='hp'?1.07:.93;const b=AC.createBiquadFilter();b.type=type==='hp'?'highpass':'bandpass';b.frequency.value=fq;b.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(master);s.start(AC.currentTime+Math.random());return g};
    rainHi=mk('hp',5200,.5);rainMid=mk('bp',1500,.6);
    document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend():(soundOn&&AC.resume())});
    let step=0;const penta=[0,2,4,7,9,12,14,16];
    setInterval(()=>{if(document.hidden||AC.state!=='running')return;
      const area=typeof curArea==='string'?curArea:'desa',song=SONG[area]||SONG.gerhana,boss=typeof bossNow!=='undefined'&&!!bossNow,fight=boss||(typeof inFight!=='undefined'&&inFight);
      const rk=typeof wx!=='undefined'?wx.k:0,fk=typeof wx!=='undefined'?(wx.f||0):0,nk=typeof nightK!=='undefined'?nightK:0,now=AC.currentTime;
      windGain.gain.setTargetAtTime(soundOn?({salju:.09,gerhana:.07,ruin:.035,hutan:.025,desa:.012,abu:.06,bawah:.03,kubur:.08,mistis:.1}[area]||0)*(1+fk*.8+rk*.5):0,now,1);
      rainHi.gain.setTargetAtTime(soundOn?rk*.05:0,now,1.2);rainMid.gain.setTargetAtTime(soundOn?rk*.07:0,now,1.2);
      if(!soundOn)return;
      if(rk>.7&&step%8===0&&Math.random()<.18&&now-lastThunder>14){lastThunder=now;tone(52,2.4,'sawtooth',.16,.35,.5,.8);hiss(2,.14,260)}
      if(nk>.5&&rk<.3&&(area==='desa'||area==='hutan')&&Math.random()<.5){const f=4200+Math.random()*300;for(let i=0;i<3;i++)tone(f,.04,'sine',.012,i*.07,1,.2)}const chord=song.chords[Math.floor(step/16)%4];
      if(step%16===0)chord.forEach(n=>pad(semi(song.root/2,n),4.6,.045));
      if(step%8===0)tone(semi(song.root/4,chord[0]),1.6,'sine',.11,0,1,.2);
      if(step%2===0&&Math.random()<(.6-.25*(typeof nightK!=='undefined'?nightK:0)-.2*rk)){const n=penta[Math.floor(Math.random()*penta.length)];tone(semi(song.root,n+(area==='gerhana'?-1:0)),1.1,'triangle',.05,0,1,.8);tone(semi(song.root,n)*2.01,.5,'sine',.018,0,1,.8)}
      if(fight){if(step%4===0)drum(95,.22,.3);if(step%4===2)hiss(.1,.09,2200);if(boss&&step%2===1)tone(semi(song.root/2,chord[step%3]),.2,'sawtooth',.05,0,.98,.3)}
      if((area==='desa'||area==='hutan')&&Math.random()<.025){const f=2000+Math.random()*900;for(let i=0;i<3;i++)tone(f,.09,'sine',.025,i*.12,1.25,.6)}
      step++},280);
  }catch(e){AC=null}
}
function env(node,t,vol,att,dur,send){voices++;setTimeout(()=>voices--,(dur+att)*1000+120);const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);node.connect(g);g.connect(master);if(send){const s=AC.createGain();s.gain.value=send;g.connect(s);s.connect(verb)}}
function tone(f,dur,type='sine',vol=.2,delay=0,slide=1,send=.18){
  if(!AC||!soundOn||voices>(vol>.12?40:22))return;const t=AC.currentTime+delay,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(slide!==1)o.frequency.exponentialRampToValueAtTime(f*slide,t+dur);
  env(o,t,vol,.012,dur,send);o.start(t);o.stop(t+dur+.05)}
function pad(f,dur,vol){if(!AC||!soundOn)return;const t=AC.currentTime,lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
  for(const d of[-6,6]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+dur+.1)}env(lp,t,vol,1.2,dur,.7)}
function hiss(dur,vol,freq){if(!AC||!soundOn||voices>30)return;const t=AC.currentTime,n=AC.createBufferSource(),bp=AC.createBiquadFilter();n.buffer=noiseBuf;bp.type='bandpass';bp.frequency.setValueAtTime(freq,t);bp.frequency.exponentialRampToValueAtTime(freq*.35,t+dur);n.connect(bp);env(bp,t,vol,.006,dur,.15);n.start(t);n.stop(t+dur+.05)}
function drum(f,dur,vol){tone(f,dur,'sine',vol,0,.4,.1)}
const sfxLast={},gate=(k,ms)=>{const n=performance.now();if(n-(sfxLast[k]||0)<ms)return false;sfxLast[k]=n;return true};
const SFX={
  swing:()=>gate('sw',60)&&hiss(.17,.22,3200),hit:()=>{if(!gate('hit',45))return;drum(180,.14,.3);hiss(.09,.25,1500);tone(1900,.05,'square',.04)},
  hurt:()=>tone(130,.3,'sawtooth',.2,0,.5),coin:()=>{if(!gate('coin',70))return;tone(988,.08,'square',.09);tone(1318,.18,'square',.09,.07)},
  level:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.35,'triangle',.22,i*.09)),quest:()=>[392,523,784].forEach((f,i)=>tone(f,.5,'triangle',.2,i*.12)),
  bolt:()=>tone(1200,.28,'sawtooth',.11,0,.25),spin:()=>tone(260,.35,'sawtooth',.14,0,2.6),dodge:()=>tone(300,.16,'sine',.14,0,2),
  talk:()=>tone(660,.05,'sine',.08),boom:()=>{tone(90,.6,'sawtooth',.2,0,.35,.6);drum(70,.9,.45);hiss(.7,.2,700)},pick:()=>tone(740,.14,'sine',.18,0,1.6)
};

/* ---------- karakter ---------- */
const rimColor={value:new THREE.Color(.55,.68,1)};
/* bahan karakter: bayangan halus dan cahaya tepi agar siluet terbaca di latar apa pun */
function rimShader(s){s.uniforms.rimColor=rimColor;s.fragmentShader='uniform vec3 rimColor;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
  '#include <emissivemap_fragment>\nfloat rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);totalEmissiveRadiance+=rimColor*rim*.42+diffuseColor.rgb*.07;')}
function actorMat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.08,emissive:new THREE.Color(0,0,0)});m.onBeforeCompile=rimShader;return m}
function pivot(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function linGeo(parts){const g=merge(parts,true);const a=g.attributes.color.array;for(let i=0;i<a.length;i++)a[i]=Math.pow(a[i],2.2);g.attributes.color.lin=true;g.userData.lin=true;return g}
function limb(parent,parts,mat){const m=new THREE.Mesh(linGeo(parts),mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const BALL=(r,w=14,h=10)=>new THREE.SphereGeometry(r,w,h),CAP=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12),RING=(r,t)=>new THREE.TorusGeometry(r,t,8,18);
function humanoid(o){
  const g=new THREE.Group(),mat=actorMat(),skin=o.skin||'#f0b98f',body=pivot(g,0,0,0),trim=o.trim||'#ffffff',boot='#4a2f22',gold='#ffd35a';
  const torso=pivot(body,0,.95,0),head=pivot(body,0,1.62,0);
  limb(torso,[P(CAP(.25,.3,.6),o.coat,0,.16,0,{s:[1.08,1,.86]}),P(BALL(.27),o.coat,0,.4,0,{s:[1.18,.7,.92]}),
    P(CAP(.31,.31,.13),o.belt||'#5a3a28',0,-.14,0,{s:[1,1,.9]}),P(CAP(.3,.46,.36),o.coat,0,-.36,0,{s:[1,1,.9]}),P(RING(.455,.028),trim,0,-.53,0,{rx:1.5708,s:[1,.9,1]}),
    P(BOX(.13,.11,.05),gold,0,-.14,.29),P(BOX(.17,.17,.11),'#6a4228',.25,-.24,.24),P(BOX(.19,.05,.13),gold,.25,-.16,.24),
    P(BOX(.07,.46,.04),trim,0,.16,.255),P(RING(.19,.075),trim,0,.47,0,{rx:1.5708}),
    P(BALL(.16),o.pad||trim,-.35,.36,0,{s:[1,.82,1]}),P(BALL(.16),o.pad||trim,.35,.36,0,{s:[1,.82,1]}),P(RING(.125,.022),gold,-.37,.31,0,{rx:1.5708}),P(RING(.125,.022),gold,.37,.31,0,{rx:1.5708})],mat);
  const hp=[P(BALL(.31,20,16),skin,0,.05,0,{s:[1,1.02,.97]}),P(BALL(.06,8,6),skin,-.3,.02,0),P(BALL(.06,8,6),skin,.3,.02,0),P(BALL(.045,8,6),skin,0,0,.305),
    P(BALL(.062,10,8),'#ffffff',-.11,.07,.262,{s:[1,1.15,.55]}),P(BALL(.062,10,8),'#ffffff',.11,.07,.262,{s:[1,1.15,.55]}),
    P(BALL(.037,8,6),'#241c38',-.105,.065,.297),P(BALL(.037,8,6),'#241c38',.105,.065,.297),
    P(BOX(.11,.028,.03),o.hair||'#2b1b12',-.115,.175,.285,{rz:.1}),P(BOX(.11,.028,.03),o.hair||'#2b1b12',.115,.175,.285,{rz:-.1}),P(BOX(.1,.022,.03),'#a8564c',0,-.11,.285)];
  if(o.hat==='hood')hp.push(P(CONE(.4,.52,14),trim,0,.4,-.1,{rx:-.35}),P(BALL(.34),trim,0,.09,-.1,{s:[1.04,1.04,.92]}));
  else if(o.hat==='straw')hp.push(P(CONE(.62,.3,20),'#d9b45a',0,.36,0),P(RING(.3,.025),'#8a3a2c',0,.33,0,{rx:1.5708}),P(BALL(.32),o.hair,0,.06,-.09));
  else{hp.push(P(BALL(.33),o.hair,0,.13,-.07,{s:[1.04,.94,1.02]}));
    for(const[x,y,z,rx,rz] of[[-.17,.28,.17,.9,.5],[0,.32,.19,1.1,0],[.17,.28,.17,.9,-.5],[.02,.42,-.04,-.2,-.35],[-.15,.36,-.12,-.6,.45],[.19,.18,-.24,-1.4,-.5],[-.19,.18,-.24,-1.4,.5]])hp.push(P(CONE(.11,.27,7),o.hair,x,y,z,{rx,rz}));
    if(o.hat==='crown'){hp.push(P(RING(.25,.04),'#ffcc44',0,.34,-.02,{rx:1.5708}));for(let i=0;i<7;i++){const q=i/7*6.283;hp.push(P(CONE(.06,.3,6),'#ffcc44',Math.cos(q)*.25,.5,Math.sin(q)*.25-.02))}}}
  if(o.beard)hp.push(P(CONE(.21,.45,12),o.beard,0,-.3,.16,{rx:Math.PI}),P(BOX(.22,.06,.07),o.beard,0,-.07,.29));
  limb(head,hp,mat);
  const arm=s=>{const a=pivot(torso,.42*s,.32,0);limb(a,[P(CAP(.105,.085,.3),o.coat,0,-.14,0),P(BALL(.088,10,8),o.coat,0,-.29,0),P(CAP(.085,.075,.2),o.glove||trim,0,-.4,0),P(RING(.082,.018),gold,0,-.31,0,{rx:1.5708}),
    P(BALL(.105,10,8),skin,0,-.54,0,{s:[.92,1,1.05]}),P(BALL(.045,8,6),skin,-.08*s,-.52,.06)],mat);return a};
  const leg=s=>{const l=pivot(body,.16*s,.6,0);limb(l,[P(CAP(.125,.095,.34),o.pants||'#3a3f5e',0,-.16,0),P(CAP(.11,.115,.22),boot,0,-.41,0),P(RING(.11,.022),gold,0,-.31,0,{rx:1.5708}),P(BALL(.13,12,8),boot,0,-.52,.06,{s:[.95,.68,1.4]})],mat);return l};
  const rig={g,body,torso,head,armL:arm(-1),armR:arm(1),legL:leg(-1),legR:leg(1),mat};
  if(o.cape){rig.cape=pivot(torso,0,.4,-.26);limb(rig.cape,[P(new THREE.CylinderGeometry(.34,.5,1.08,14,3,true,2.2,1.9),o.cape,0,-.55,.3),P(new THREE.CylinderGeometry(.345,.3,.1,14,1,true,2.2,1.9),gold,0,-.01,.3),P(new THREE.CylinderGeometry(.505,.492,.09,14,1,true,2.2,1.9),gold,0,-1.06,.3)],mat);mat.side=THREE.DoubleSide}
  if(o.lantern){const l=pivot(torso,-.34,-.3,.14);limb(l,[P(BOX(.15,.03,.15),gold,0,.1,0),P(BOX(.15,.03,.15),gold,0,-.1,0),P(CONE(.11,.09,4),gold,0,.16,0,{ry:.785})],mat);
    const core=new THREE.Mesh(BOX(.095,.16,.095),emissive('#ffb545',2.6));l.add(core);glow('#ffb545',.8,l,.6);rig.lantern=l}
  if(o.sword){const w=pivot(rig.armR,0,-.54,0);w.rotation.x=Math.PI/2;
    limb(w,[P(CAP(.035,.035,.24),'#4a2f22',0,0,0),P(BALL(.05,8,6),gold,0,-.14,0),P(BOX(.34,.06,.09),gold,0,.14,0),P(BALL(.045,8,6),gold,-.18,.15,0),P(BALL(.045,8,6),gold,.18,.15,0),
      P(BOX(.12,.95,.032),'#e6edff',0,.65,0),P(CONE(.085,.2,4),'#e6edff',0,1.22,0,{s:[1,1,.3],ry:.785})],mat);
    const edge=new THREE.Mesh(BOX(.03,.9,.05),emissive(o.sword,1.8));edge.position.y=.65;w.add(edge);rig.blade=edge}
  if(o.staff){const w=pivot(rig.armR,0,-.54,0);limb(w,[P(CAP(.035,.045,1.7),'#6d4a35',0,.25,0),P(RING(.17,.028),gold,0,1.15,0)],mat);const orb=new THREE.Mesh(ICO(.12,1),emissive(o.staff,2));orb.position.y=1.15;w.add(orb);glow(o.staff,.9,w,.6).position.y=1.15}
  if(o.shield){limb(rig.armL,[P(CAP(.34,.34,.08),o.shield,-.13,-.38,.06,{rz:1.5708}),P(RING(.33,.035),gold,-.17,-.38,.06,{ry:1.5708}),P(BALL(.1,10,8),gold,-.18,-.38,.06,{s:[.6,1,1]})],mat)}
  g.scale.setScalar(o.scale||1);return rig;
}
let curDt=1/60;
const easeOut=t=>1-Math.pow(1-t,3);
function animHumanoid(r,t,speed,atk){
  if(r.glb){
    if(atk&&atk.t<1&&atk!==r.lastAtk){r.lastAtk=atk;
      if(atk.spin)playOne(r,'2H_Melee_Attack_Spin',.55);else if(atk.cast)playOne(r,'Spellcast_Shoot',.5);
      else playOne(r,['1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Chop'][atk.combo],atk.combo===2?.66:.48)}
    moveAnim(r,speed);tickRig(r,curDt);return}
  const J=[r.legL.rotation,r.legR.rotation,r.armL.rotation,r.armR.rotation,r.torso.rotation],prev=J.map(v=>[v.x,v.y,v.z]);
  const run=Math.min(1,speed/5),w=Math.sin(t*(6+run*5))*Math.min(1,speed/3.5),breath=Math.sin(t*2.2);
  r.legL.rotation.x=w*.9;r.legR.rotation.x=-w*.9;r.armL.rotation.x=-w*.75+breath*.03*(1-run);r.armR.rotation.x=w*.5-.15;
  r.armR.rotation.z=.09+breath*.02;r.armL.rotation.z=-.09-breath*.02;r.armL.rotation.y=r.armR.rotation.y=0;
  r.torso.rotation.y=w*.16;r.torso.rotation.x=run*.2;r.torso.rotation.z=0;
  r.head.rotation.y=-r.torso.rotation.y*.6+(1-run)*Math.sin(t*.7)*.12;
  r.body.position.y=Math.abs(w)*.09+breath*.018*(1-run);r.torso.scale.y=1+breath*.012*(1-run);
  if(r.cape)r.cape.rotation.x=.14+run*.8+Math.sin(t*9)*.09*run+breath*.02;
  let fast=false;
  if(atk&&atk.t<1){fast=true;const k=atk.t,wind=smooth(0,.3,k),sw=easeOut(clamp((k-.3)/.28,0,1)),back=smooth(.66,1,k),side=atk.combo===1?-1:1;
    if(atk.combo===2){r.armR.rotation.x=lerp(lerp(-.2,-3,wind),-.35,sw)*(1-back)-.15*back;r.armL.rotation.x=r.armR.rotation.x*.6;r.torso.rotation.x=(-.25*wind+.8*sw)*(1-back)}
    else{const z=lerp(-1.5*wind,1.7,sw)*side;r.armR.rotation.x=-1.5*(1-back*.8);r.armR.rotation.z=z*(1-back);r.torso.rotation.y=lerp(-.8*wind,.9,sw)*side*(1-back);r.torso.rotation.x=.12*sw}
    r.legL.rotation.x=-.4*(1-back);r.legR.rotation.x=.4*(1-back)}
  const k=1-Math.exp(-curDt*(fast?34:16));
  J.forEach((v,i)=>{v.x=lerp(prev[i][0],v.x,k);v.y=lerp(prev[i][1],v.y,k);v.z=lerp(prev[i][2],v.z,k)});
}

/* ---------- makhluk ---------- */
const KIND={
  lumut:{name:'Lendir Lumut',hp:44,dmg:9,spd:2.6,xp:14,gold:4,r:.6,reach:1.5,wind:.6,color:'#63d66b',rig:'slime'},
  serigala:{name:'Serigala Kabut',hp:62,dmg:14,spd:4.6,xp:22,gold:7,r:.7,reach:1.8,wind:.45,color:'#7f8bb5',rig:'wolf'},
  kumbang:{name:'Tulang Pasir',hp:81,dmg:16,spd:3.2,xp:26,gold:9,r:.7,reach:1.6,wind:.55,color:'#e0903a',rig:'beetle'},
  hantu:{name:'Arwah Es',hp:91,dmg:18,spd:3.3,xp:32,gold:10,r:.6,reach:6,wind:.8,color:'#9fe0ff',rig:'ghost',ranged:true},
  bayang:{name:'Prajurit Bayang',hp:120,dmg:22,spd:3.8,xp:40,gold:12,r:.6,reach:1.9,wind:.5,color:'#8a4dff',rig:'knight'},
  akar:{name:'Ratu Akar',hp:950,dmg:24,spd:2.4,xp:160,gold:90,r:1.8,reach:3.6,wind:1,color:'#59c46a',rig:'treant',boss:true},
  batu:{name:'Penjaga Batu',hp:1900,dmg:36,spd:2.3,xp:260,gold:140,r:1.7,reach:3.8,wind:1.05,color:'#ffb545',rig:'golem',boss:true},
  ratu:{name:'Ratu Salju',hp:2400,dmg:32,spd:3.1,xp:340,gold:180,r:1.2,reach:9,wind:.95,color:'#8fdcff',rig:'queen',boss:true,ranged:true},
  raja:{name:'Raja Gerhana',hp:5600,dmg:46,spd:3.4,xp:900,gold:600,r:1.6,reach:4.2,wind:.95,color:'#c04dff',rig:'king',boss:true}
};
function creature(type){
  const k=KIND[type];
  if(k.make)return k.make();
  if(k.rig==='knight')return character('warrior',{tint:'#8f7ac0',eyes:'#c04dff',weapon:'1H_Sword',weaponTint:'#b9a6e8'});
  if(k.rig==='beetle')return character('minion',{tint:'#e8c493',eyes:'#ffb545',scale:.92});
  if(k.rig==='ghost')return character('smage',{tint:'#a9dcff',eyes:'#ffffff'});
  if(k.rig==='queen')return character('mage',{tint:'#9fd0ff',scale:1.75,hide:['Spellbook','1H_Wand']});
  if(k.rig==='king')return character('warrior',{tint:'#6a4a86',eyes:'#ff4df0',scale:2.2,weapon:'2H_Sword',weaponTint:'#b070d0',weaponGlow:'#7a1f8a'});
  return beast(type);
}
function animCreature(e,t,moving){
  const r=e.rig,k=e.kind,wind=e.wind>0?1-e.wind/k.wind:0,strike=e.strike>0?e.strike/.25:0;
  if(r.glb){
    if(e.wind>0&&!r.winding){r.winding=true;playOne(r,k.ranged?'Spellcast_Shoot':k.boss?'2H_Melee_Attack_Chop':'1H_Melee_Attack_Chop',k.wind*1.9)}
    if(e.wind<=0)r.winding=false;
    if(e.stagger>.2&&!r.hurt){r.hurt=true;playOne(r,'Hit_A',.4)}if(e.stagger<=0)r.hurt=false;
    moveAnim(r,moving?k.spd:0);tickRig(r,curDt);if(k.rig==='ghost'||k.rig==='queen')r.body.position.y=.35+Math.sin(t*2.2+e.seed)*.15;return}
  r.anim(t,moving,wind,strike,e);
}
function animSkins(){}
