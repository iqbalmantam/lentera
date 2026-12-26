
/* ================= MENIT PERTAMA: pembuka sinematik dan panduan bertahap ================= */
KIND.boneka={name:'Boneka Jerami',hp:90,dmg:0,spd:0,xp:20,gold:6,r:.75,reach:0,wind:99,color:'#d9b35c',rig:'slime'};
const touchUI=matchMedia('(pointer:coarse)').matches;
const COACH=[
  {t:()=>touchUI?'Geser joystick di kiri bawah untuk berjalan':'Tekan W A S D untuk berjalan',hint:null},
  {t:()=>touchUI?'Dekati boneka jerami, lalu ketuk tombol pedang':'Dekati boneka jerami, lalu tekan J',hint:'bAtk'},
  {t:()=>touchUI?'Ketuk tombol » untuk berguling menghindar':'Tekan Spasi untuk berguling menghindar',hint:'bDodge'},
  {t:()=>'Ikuti panah kuning ke Nyai Sekar di dekat Lentera Agung',hint:null}
];
let coachEl=null,opening=false,coachStep=-1,coachPos=null;
function coachDom(){
  if(coachEl)return coachEl;
  coachEl=document.createElement('div');coachEl.id='coach';coachEl.setAttribute('role','status');coachEl.setAttribute('aria-live','polite');coachEl.hidden=true;
  coachEl.innerHTML='<div class="dots" aria-hidden="true"></div><p></p><button type="button">Lewati</button>';
  coachEl.querySelector('button').onclick=()=>coachEnd(true);
  $('hud').append(coachEl);return coachEl;
}
function coachShow(i){
  const c=coachDom();coachStep=i;S.tut=i;c.hidden=false;c.querySelector('p').textContent=COACH[i].t();
  c.querySelector('.dots').innerHTML=COACH.map((_,k)=>`<i class="${k<i?'ok':k===i?'now':''}"></i>`).join('');
  for(const id of['bAtk','bDodge'])$(id).classList.toggle('hint',COACH[i].hint===id);
}
function coachEnd(skipped){
  S.tut=99;coachStep=-1;if(coachEl)coachEl.hidden=true;for(const id of['bAtk','bDodge'])$(id).classList.remove('hint');
  enemies.filter(e=>e.type==='boneka').forEach(despawn);
  if(!skipped)toast('Siap! Kamu sudah paham dasarnya',2600);
}
function coachReward(n,gold,label){S.gold+=gold;gainXp(n);floatText(H.x,height(H.x,H.z)+2.4,H.z,label||('+'+n+' XP'),'#ffd35a');SFX.quest();burst(H.x,height(H.x,H.z)+1,H.z,'#ffd35a',16,4)}
function coachStart(){
  if(S.main>=1){S.tut=99;return}
  if(S.tut===undefined)S.tut=0;
  if(S.tut>=99)return;
  if(S.tut>0){coachShow(Math.min(S.tut,COACH.length-1));coachPos={x:H.x,z:H.z};return}
  /* pembuka sinematik: kamera mengitari Lentera Agung yang retak */
  opening=true;cine=5.6;cineTarget={x:0,z:0,top:3.4};releaseInput();SFX.boom();
  const c=$('cine');c.querySelector('b').textContent='Lembah Surya';c.querySelector('span').textContent='Lentera Agung retak. Cahayanya padam satu per satu.';c.classList.add('on');$('hud').classList.add('cine');
  shockwave(0,0,'#ffd35a',9,1.2);
  setTimeout(()=>{if(opening&&cine>0){c.querySelector('b').textContent='Tiga Bara dicuri';c.querySelector('span').textContent='Sosok berjubah gelap membawanya pergi. Hanya seorang Penjaga yang bisa menyalakannya kembali.';SFX.level()}},2900);
}
function openingDone(){
  if(!opening)return;opening=false;if(cine>0){cine=0;$('cine').classList.remove('on');$('hud').classList.remove('cine');cineTarget=null}
  coachPos={x:H.x,z:H.z};coachShow(0);
}
addEventListener('pointerdown',()=>{if(opening&&cine<4.8)openingDone()},true);
addEventListener('keydown',e=>{if(opening&&cine<4.8&&e.code!=='Escape')openingDone()},true);
let coachArrow=null;
function coachTick(dt){
  if(coachArrow&&coachStep!==1)coachArrow.visible=false;
  if(opening&&cine<=0)openingDone();
  if(S.tut===undefined||S.tut>=99||coachStep<0||!playing)return;
  if(S.main>=1){coachEnd(true);return}
  if(coachEl)coachEl.style.visibility=near?'hidden':'visible';
  if(coachStep===3&&coachEl){const p=coachEl.querySelector('p'),t=dist(H.x,H.z,coachPos.x,coachPos.z)<4.5?(touchUI?'Ketuk tombol Bicara untuk menyapa Nyai Sekar':'Tekan E untuk menyapa Nyai Sekar'):COACH[3].t();if(p.textContent!==t)p.textContent=t}
  if(coachStep===0&&dist(H.x,H.z,coachPos.x,coachPos.z)>5){coachReward(4,5,'+5 koin');coachShow(1)}
  else if(coachStep===1){
    if(!enemies.some(e=>e.type==='boneka'&&!e.dead)){
      const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);
      for(const[f,sd] of[[5,0],[5,2.5],[5,-2.5],[4,0],[6,0],[3,3],[3,-3]]){const x=H.x+fx*f-fz*sd,z=H.z+fz*f+fx*sd;if(walkable(x,z)&&dist(x,z,0,0)>3){spawn('boneka',x,z,{tag:'latihan',aggro:0});break}}
    }
    const d=enemies.find(e=>e.type==='boneka'&&!e.dead);
    if(!coachArrow){coachArrow=new THREE.Mesh(new THREE.ConeGeometry(.35,.7,4),new THREE.MeshBasicMaterial({color:0xffd35a,depthTest:false,transparent:true,opacity:.95}));coachArrow.rotation.x=Math.PI;coachArrow.renderOrder=9;scene.add(coachArrow)}
    coachArrow.visible=!!d;if(d)coachArrow.position.set(d.x,height(d.x,d.z)+2.6+Math.sin(T*5)*.2,d.z);
  }
  else if(coachStep===2&&(H.dash>0||H.cd.dodge>0)){coachReward(8,5,'Bagus! +8 XP');coachShow(3)}
}
function coachKill(e){
  if(e.type==='boneka'&&coachStep===1){later(.6,()=>{coachReward(0,0,'Mantap!');coachShow(2)})}
}
