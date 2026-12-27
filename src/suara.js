/* ---------- suara (disintesis): musik berlapis per wilayah, efek suara per kelas, suasana alam ----------
   rantai keluaran: bus musik/efek -> volume pemain -> kompresor -> penguat -> pembatas puncak */
let AC=null,master=null,musicBus=null,sfxBus=null,bus=null,verb=null,soundOn=true,windGain=null,noiseBuf=null,rainHi=null,rainMid=null,ends=[],lastThunder=0,musicT=0,tickId=0,anal=null,sepi=0,bangun=0,pasang=false;
const VOLS=[.5,.75,1,1.3,1.7];let volIdx=2;
const SONG={desa:{root:220,chords:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]]},hutan:{root:196,chords:[[0,3,7],[-2,2,5],[3,7,10],[0,3,7]]},
  ruin:{root:207.65,chords:[[0,4,7],[1,5,8],[0,4,7],[-2,1,5]]},salju:{root:246.94,chords:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]]},gerhana:{root:146.83,chords:[[0,3,6],[1,4,8],[-1,3,6],[0,3,7]]},
  abu:{root:130.81,chords:[[0,1,7],[-2,3,7],[0,3,6],[-4,1,5]]},bawah:{root:110,chords:[[0,3,7],[-2,2,5],[-4,0,3],[-5,-1,2]]},
  kubur:{root:98,chords:[[0,3,6],[1,4,7],[0,3,6],[-1,2,5]]},mistis:{root:116.54,chords:[[0,2,7],[-1,3,8],[0,3,7],[1,5,8]]}};
/* tema melodi tiap wilayah: indeks tangga nada per langkah (16 langkah per akord), -1 berarti diam */
const MAJ=[0,2,4,7,9,12,14,16],MIN=[0,3,5,7,10,12,15,17];
const MOTIF={desa:[0,-1,2,-1,4,-1,2,-1,3,-1,2,-1,0,-1,-1,-1],hutan:[0,-1,-1,2,-1,1,-1,-1,3,-1,2,-1,-1,0,-1,-1],
  ruin:[0,-1,1,-1,2,-1,-1,1,0,-1,-1,-1,3,-1,2,-1],salju:[4,-1,-1,2,-1,-1,0,-1,2,-1,-1,4,-1,-1,5,-1],
  gerhana:[0,-1,-1,1,-1,-1,0,-1,-1,3,-1,-1,2,-1,1,-1],abu:[0,-1,0,-1,1,-1,-1,-1,0,-1,0,-1,2,-1,-1,-1],
  bawah:[0,-1,-1,-1,2,-1,-1,-1,1,-1,-1,-1,3,-1,-1,-1],kubur:[0,-1,-1,-1,-1,1,-1,-1,0,-1,-1,-1,-1,-1,2,-1],
  mistis:[0,2,4,2,-1,-1,5,4,2,-1,-1,0,-1,-1,-1,-1]};
const semi=(f,n)=>f*Math.pow(2,n/12),rv=(f,a=.05)=>f*(1+(Math.random()*2-1)*a);
const clsNow=()=>(typeof S!=='undefined'&&S&&S.cls)||'ksatria';

function audioStart(){
  if(AC){AC.resume&&AC.resume();return}
  try{try{AC=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'})}catch(e){AC=new (window.AudioContext||window.webkitAudioContext)()}
    const lim=AC.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;lim.connect(AC.destination);anal=AC.createAnalyser();anal.fftSize=512;lim.connect(anal);
    const up=AC.createGain();up.gain.value=1.3;up.connect(lim);
    const comp=AC.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=10;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.2;comp.connect(up);
    master=AC.createGain();master.gain.value=VOLS[volIdx];master.connect(comp);
    musicBus=AC.createGain();musicBus.gain.value=.42;musicBus.connect(master);sfxBus=AC.createGain();sfxBus.gain.value=1;sfxBus.connect(master);bus=sfxBus;
    const len=Math.floor(AC.sampleRate*(matchMedia('(pointer: coarse)').matches?1.5:2.4)),ir=AC.createBuffer(2,len,AC.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){lp+=((Math.random()*2-1)-lp)*(.25+.75*(1-i/len));d[i]=lp*Math.pow(1-i/len,2.6)}}
    verb=AC.createConvolver();verb.buffer=ir;const wet=AC.createGain();wet.gain.value=.5;verb.connect(wet);wet.connect(master);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const wind=AC.createBufferSource();wind.buffer=noiseBuf;wind.loop=true;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;windGain=AC.createGain();windGain.gain.value=0;wind.connect(lp);lp.connect(windGain);windGain.connect(master);wind.start();
    /* hujan: derau tersaring, dua lapis (desis halus dan butir deras) */
    const mk=(type,fq,q)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.playbackRate.value=type==='hp'?1.07:.93;const b=AC.createBiquadFilter();b.type=type==='hp'?'highpass':'bandpass';b.frequency.value=fq;b.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(master);s.start(AC.currentTime+Math.random());return g};
    rainHi=mk('hp',5200,.5);rainMid=mk('bp',1500,.6);
    if(!pasang){pasang=true;
      ['pointerdown','keydown','touchend'].forEach(ev=>addEventListener(ev,()=>{if(AC&&soundOn&&!document.hidden&&AC.state!=='running'&&AC.state!=='closed')AC.resume().catch(()=>{})},true));
      document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend():(soundOn&&AC.resume())})}
    let step=0;
    /* penjadwal dengan pandangan ke depan: nada dijadwalkan pada waktu pasti sehingga ritme rapat walau timer tersendat */
    tickId=setInterval(()=>{if(document.hidden)return;
      if(AC.state!=='running'){if(soundOn&&AC.state!=='closed')AC.resume().catch(()=>{});return}
      try{periksa()}catch(e){}
      try{
      const area=typeof curArea==='string'?curArea:'desa',now=AC.currentTime;
      const rk=(typeof wx!=='undefined'&&wx.k)||0,fk=(typeof wx!=='undefined'&&Math.max(wx.f||0,wx.p||0))||0;
      windGain.gain.setTargetAtTime(soundOn?({salju:.09,gerhana:.07,ruin:.035,hutan:.025,desa:.012,abu:.06,bawah:.03,kubur:.08,mistis:.1}[area]||0)*(1+fk*.8+rk*.5):0,now,1);
      rainHi.gain.setTargetAtTime(soundOn?rk*.05:0,now,1.2);rainMid.gain.setTargetAtTime(soundOn?rk*.07:0,now,1.2);
      if(!soundOn)return;
      if(musicT<now-.05)musicT=now+.08;
      while(musicT<now+1.9){bus=musicBus;try{musicStep(step++,musicT-now)}catch(e){}finally{bus=sfxBus}musicT+=.28}
      }catch(e){}
    },200);
  }catch(e){AC=null}
}
/* penjaga: bila keluaran berisi NaN (filter meledak) atau hening terus saat seharusnya berbunyi, bangun ulang mesin suara */
const bufA=new Float32Array(512);
function periksa(){
  if(!anal)return;const n=performance.now();if(n-sepi<1000)return;sepi=n;
  anal.getFloatTimeDomainData(bufA);let mx=0,bad=false;for(let i=0;i<bufA.length;i++){const v=bufA[i];if(v!==v||v===Infinity||v===-Infinity){bad=true;break}const a=v<0?-v:v;if(a>mx)mx=a}
  const ct=AC.currentTime;macet=(ct===ctLama&&!document.hidden)?macet+1:0;ctLama=ct;
  hening=(!bad&&mx===0&&soundOn&&typeof playing!=='undefined'&&playing&&!paused)?hening+1:0;
  if((bad||hening>=8||macet>=3)&&n-bangun>10000)bangunUlang();
}
let hening=0,macet=0,ctLama=-1;
function bangunUlang(){
  bangun=performance.now();hening=0;macet=0;ctLama=-1;clearInterval(tickId);const lama=AC;AC=null;anal=null;ends=[];musicT=0;
  try{lama.close()}catch(e){}
  audioStart();
}
function setVol(i){volIdx=Math.max(0,Math.min(VOLS.length-1,i));if(AC&&master)master.gain.setTargetAtTime(VOLS[volIdx],AC.currentTime,.05)}

function musicStep(step,dl){
  const area=typeof curArea==='string'?curArea:'desa',song=SONG[area]||SONG.gerhana,boss=typeof bossNow!=='undefined'&&!!bossNow,fight=boss||(typeof inFight!=='undefined'&&inFight);
  const rk=typeof wx!=='undefined'?wx.k:0,nk=typeof nightK!=='undefined'?nightK:0,s16=step%16,bar=Math.floor(step/16);
  const chord=song.chords[bar%4],minor=(chord[1]-chord[0])===3,sc=minor?MIN:MAJ;
  if(nk>.5&&rk<.3&&(area==='desa'||area==='hutan')&&Math.random()<.5){const f=4200+Math.random()*300;for(let i=0;i<3;i++)tone(f,.04,'sine',.02,dl+i*.07,1,.2)}
  if((area==='desa'||area==='hutan')&&Math.random()<.025){const f=2000+Math.random()*900;for(let i=0;i<3;i++)tone(f,.09,'sine',.04,dl+i*.12,1.25,.6)}
  /* alas: pad akord yang tebal */
  if(s16===0)chord.forEach(n=>{pad(semi(song.root,n),4.8,.07,dl);pad(semi(song.root,n)*2,4.8,.025,dl)});
  /* bass: dua lapis agar terdengar di speaker HP */
  const bi=fight?2:4;
  if(s16%bi===0){const n=chord[0]+(!fight&&s16===8?7:0),f=semi(song.root/2,n);tone(f,bi*.26,'triangle',.26,dl,1,.08);tone(f*2,bi*.2,'sine',.09,dl,1,.08)}
  /* tema melodi: dibalik tiap frasa ganjil agar tidak monoton, makin jarang saat malam dan hujan */
  const mo=MOTIF[area]||MOTIF.gerhana;let idx=(bar%2===1&&!fight)?mo[15-s16]:mo[s16];
  if(idx>=0&&Math.random()<1-.3*nk-.25*rk){const f=semi(song.root*2,chord[0]+sc[idx]),p=(Math.random()-.5)*.6;pluck(f,1.1,.15,dl,p,.4);if(idx>=3)pluck(f*2,.45,.04,dl+.02,-p,.5)}
  /* denyut pertarungan: tendangan, snare, hi-hat, dan tom saat bos */
  if(fight){
    if(s16%4===0)thump(62,.34,boss?.62:.5,dl);
    if(s16%8===4){sweep(.15,.26,2400,900,{delay:dl,send:.2});tone(190,.1,'triangle',.14,dl,.6,.1)}
    if(s16%2===1)sweep(.04,.07,7500,6000,{type:'highpass',delay:dl,send:.05,pan:(s16%4===1?-.3:.3)});
    if(boss){if(s16%8===6)thump(92,.3,.45,dl);if(s16%2===1)tone(semi(song.root/2,chord[step%3]),.2,'sawtooth',.07,dl,.98,.3)}
  }
}

const nv=()=>{const n=AC.currentTime;if(ends.length>40)ends=ends.filter(e=>e>n);let c=0;for(const e of ends)if(e>n)c++;return c};
function env(node,t,vol,att,dur,send,pan){
  ends.push(t+dur+att+.1);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,vol),t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);node.connect(g);
  let out=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);out=p}
  out.connect(bus||sfxBus);
  if(send){const s=AC.createGain();s.gain.value=send;out.connect(s);s.connect(verb)}}
function tone(f,dur,type='sine',vol=.2,delay=0,slide=1,send=.18,pan=0){
  if(!AC||!soundOn||nv()>(vol>.12?70:42))return;const t=AC.currentTime+delay,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(slide!==1)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);
  env(o,t,vol,.012,dur,send,pan);o.start(t);o.stop(t+dur+.05)}
function pad(f,dur,vol,delay=0){if(!AC||!soundOn)return;const t=AC.currentTime+delay,lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
  for(const d of[-6,6]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+dur+.1)}env(lp,t,vol,1.2,dur,.7)}
/* desis/derau tersaring yang frekuensinya meluncur; dasar dari ayunan, tebasan, hembusan, hentakan */
function sweep(dur,vol,f0,f1,o={}){if(!AC||!soundOn||nv()>60)return;const t=AC.currentTime+(o.delay||0),n=AC.createBufferSource(),bp=AC.createBiquadFilter();
  n.buffer=noiseBuf;bp.type=o.type||'bandpass';bp.Q.value=o.q||1;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  n.connect(bp);env(bp,t,vol,o.att||.006,dur,o.send===undefined?.15:o.send,o.pan);n.start(t,Math.random());n.stop(t+dur+.05)}
const hiss=(dur,vol,freq)=>sweep(dur,vol,freq,freq*.35);
/* dering logam: tiga sinus tak harmonis yang meluruh pada kecepatan berbeda (bel, denting pedang, koin) */
function ping(f,dur,vol,delay=0,pan=0,send=.3){for(const[m,v,d]of[[1,1,1],[2.76,.45,.55],[5.4,.2,.3]])tone(f*m,dur*d,'sine',vol*v,delay,1,send,pan)}
function thump(f,dur,vol,delay=0,pan=0){tone(f,dur,'sine',vol,delay,.35,.1,pan);sweep(.03,vol*.5,2500,800,{delay,pan,send:0})}
/* petikan: segitiga dengan filter yang menutup, untuk melodi dan tali busur */
function pluck(f,dur,vol,delay=0,pan=0,send=.35){
  if(!AC||!soundOn||nv()>64)return;const t=AC.currentTime+delay,o=AC.createOscillator(),o2=AC.createOscillator(),g2=AC.createGain(),lp=AC.createBiquadFilter();
  o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.005;g2.gain.value=.35;
  lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(9000,f*7),t);lp.frequency.exponentialRampToValueAtTime(Math.max(200,f*1.5),t+dur);
  o.connect(lp);o2.connect(g2);g2.connect(lp);env(lp,t,vol,.006,dur,send,pan);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05)}
function drum(f,dur,vol){thump(f,dur,vol)}

/* posisi suara: bergeser kiri-kanan mengikuti letak di layar */
function panAt(x,z){if(x===undefined||typeof camera==='undefined')return 0;try{const v=new THREE.Vector3(x,0,z).project(camera);return Math.max(-.85,Math.min(.85,v.x*.9))}catch(e){return 0}}
const sfxLast={},gate=(k,ms)=>{const n=performance.now();if(n-(sfxLast[k]||0)<ms)return false;sfxLast[k]=n;return true};
const SFX={
  guntur(d=.8){if(!AC||!soundOn)return;tone(46,3,'sawtooth',.26,d,.4,.6);tone(31,2.4,'sine',.3,d,.5,.5);tone(78,1.2,'triangle',.14,d+.15,.5,.5);setTimeout(()=>{try{hiss(2.2,.16,280)}catch(e){}},d*1000)},
  swing:()=>{if(!gate('sw',60))return;
    if(clsNow()==='barbar'){sweep(.26,.62,500,1900,{q:.8,send:.12});thump(95,.2,.34,.04)}
    else{sweep(.2,.55,1500,4800,{q:1.1,send:.12});ping(rv(2400),.25,.07,.08)}},
  hit:(x,z,crit)=>{if(!gate('hit',45))return;const p=panAt(x,z),c=clsNow();
    thump(rv(crit?150:170,.1),.15,crit?.46:.36,0,p);sweep(.08,.34,rv(1800,.2),700,{pan:p,send:.1});
    if(c==='ksatria'||c==='barbar')ping(rv(c==='barbar'?900:1900,.08),.18,crit?.1:.06,0,p,.2);else tone(rv(1400),.07,'triangle',.08,0,.5,.2,p);
    if(crit)ping(rv(2600),.35,.12,.03,p)},
  hurt:()=>{tone(rv(150),.32,'sawtooth',.2,0,.45);thump(80,.25,.42);sweep(.15,.25,900,200,{type:'lowpass',q:.7})},
  coin:()=>{if(!gate('coin',70))return;ping(rv(1568,.01),.3,.13,0,0,.35);ping(2093,.45,.11,.07,0,.35)},
  level:()=>{[523,659,784,1046,1318].forEach((f,i)=>{pluck(f,.9,.22,i*.09,0,.5);ping(f*2,.5,.05,i*.09,0,.5)});sweep(.9,.16,400,5000,{q:.8,send:.4});pad(523,1.6,.08)},
  quest:()=>{[392,523,784].forEach((f,i)=>{pluck(f,.8,.22,i*.13,0,.5);ping(f*2,.5,.05,i*.13,0,.5)});tone(196,.7,'triangle',.16,0,1,.4)},
  bolt:()=>{if(!gate('bolt',50))return;
    if(clsNow()==='pemanah'){pluck(rv(196,.06),.22,.34,0,0,.1);tone(rv(1100),.12,'triangle',.09,0,.4,.1);sweep(.16,.24,5200,2200,{type:'highpass',delay:.05,send:.1})}
    else{tone(rv(1000),.26,'sawtooth',.15,0,.28,.3);ping(rv(1760),.4,.08,.02);sweep(.2,.28,3500,900,{q:2,send:.3})}},
  eBolt:()=>{if(!gate('ebolt',60))return;tone(rv(540),.3,'sawtooth',.2,0,.45,.3);sweep(.25,.3,1800,500,{q:2})},
  spin:()=>{sweep(.5,.5,300,2600,{q:1.4,send:.3});tone(220,.5,'sawtooth',.16,0,2.4,.3)},
  dodge:()=>{sweep(.2,.46,700,4200,{q:.9,send:.1});tone(300,.16,'sine',.2,0,2)},
  talk:()=>tone(rv(620,.15),.05,'triangle',.13,0,1,.1),
  boom:()=>{if(!gate('boom',120))return;thump(55,.9,.66);thump(95,.5,.44,.02);sweep(.8,.34,1200,100,{type:'lowpass',q:.7,send:.5});tone(48,1.2,'sawtooth',.13,0,.5,.6)},
  pick:()=>{ping(rv(1175,.02),.22,.15);tone(1760,.12,'sine',.07,.05)},
  /* jurus 1 tiap kelas */
  skill1:()=>{const c=clsNow();
    if(c==='barbar'){sweep(.7,.46,400,1600,{type:'lowpass',q:.8,send:.25});thump(70,.5,.62);tone(90,.5,'sawtooth',.16,0,.7,.2);for(let i=0;i<6;i++)sweep(.05,.14,rv(3200,.3),1500,{delay:.1+i*.09,pan:(Math.random()-.5)*.8,send:.1})}
    else if(c==='penyihir'){[2093,2637,3136].forEach((f,i)=>ping(f,.7,.1,i*.05,(i-1)*.4,.5));sweep(.5,.22,6000,2000,{type:'highpass',send:.4});sweep(.3,.3,2500,300,{delay:.35,type:'lowpass',send:.4});thump(75,.5,.5)}
    else if(c==='pemanah'){for(let i=0;i<8;i++){const p=(i/7-.5)*1.4;pluck(rv(196,.1),.16,.2,i*.035,p,.1);sweep(.12,.14,5200,2400,{type:'highpass',delay:i*.035+.03,pan:p,send:.1})}for(let i=0;i<8;i++)sweep(.05,.2,rv(1800,.3),700,{delay:.45+i*.05,pan:(Math.random()-.5)*1.6,send:.1})}
    else{[880,1318,1760].forEach((f,i)=>ping(f,.8,.12,i*.07,0,.5));sweep(.5,.3,600,3000,{q:1,send:.3});thump(80,.5,.55);ping(rv(2200),.5,.08,.2)}},
  /* jurus 2 tiap kelas */
  skill2:()=>{const c=clsNow();
    if(c==='barbar'){for(let i=0;i<3;i++){thump(60,.4,.62,i*.2);sweep(.18,.26,1400,200,{type:'lowpass',delay:i*.2,send:.3});for(let j=0;j<3;j++)sweep(.04,.14,rv(2600,.3),1200,{delay:i*.2+.04+j*.03,pan:(Math.random()-.5)*.8,send:.1})}}
    else if(c==='penyihir'){pad(392,1.2,.1);pad(587,1.2,.07);for(let i=0;i<5;i++){const f=rv(1600,.25);tone(f,.45,'sine',.1,.1+i*.14,.3,.4,(Math.random()-.5)*1.2);thump(120,.2,.28,.4+i*.12)}ping(2349,.8,.1,.05,0,.5)}
    else if(c==='pemanah'){pluck(rv(220,.04),.24,.38,0,0,.1);sweep(.5,.3,1500,6000,{type:'highpass',q:.7,send:.15});tone(3000,.3,'sine',.06,.03,.5,.2);thump(90,.2,.3,.34)}
    else{tone(300,.25,'sawtooth',.16,0,8,.3);sweep(.4,.3,500,5000,{q:1,send:.3});tone(1760,.5,'sine',.1,.15,1,.4);thump(70,.5,.62,.2);ping(rv(2600),.5,.09,.2)}}
};
/* langkah kaki: tiap langkah pendek, bergantian kiri-kanan, bunyinya menurut permukaan wilayah */
let stepT=0,stepL=0;
function stepSound(dt){
  if(!AC||!soundOn||typeof H==='undefined')return;
  if(!(H.speed>1.2)||H.dash>0){stepT=0;return}
  stepT+=dt*Math.min(1.6,H.speed/3.5);if(stepT<.36)return;stepT=0;stepL^=1;
  const a=typeof curArea==='string'?curArea:'desa',p=stepL?.18:-.18;
  if(a==='salju')sweep(.1,.12,rv(2600,.2),1200,{pan:p,send:.1,q:.8});
  else if(a==='gerhana'||a==='abu'||a==='kubur')sweep(.07,.09,rv(1400,.2),500,{pan:p,send:.15,q:.7});
  else{sweep(.07,.09,rv(900,.2),420,{type:'lowpass',pan:p,send:.08});tone(rv(115,.1),.06,'sine',.07,0,.6,.05,p)}}
